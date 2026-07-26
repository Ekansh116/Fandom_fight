import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronsUp, Sparkles, Coins, Zap } from "lucide-react";
import { supabase } from "@/lib/db";
import { collectionNumber, rarityGradient, useResolvedImage } from "@/lib/cardImage";
import {
  effectiveStats,
  elementMeta,
  evolveCard,
  fetchGameSettings,
  fetchRarities,
  upgradeCard,
  upgradeCost,
  type GameSettings,
  type RarityConfig,
} from "@/lib/cards";

export const Route = createFileRoute("/_authenticated/card/$userItemId")({
  head: () => ({
    meta: [
      { title: "Card Details · Fandom Arena" },
      { name: "description", content: "Level up, evolve and inspect the full stat sheet of your collectible card." },
      { property: "og:title", content: "Card Details · Fandom Arena" },
      { property: "og:description", content: "Level up, evolve and inspect the full stat sheet of your collectible card." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CardPage,
  errorComponent: ({ error }) => <div className="glass m-4 p-6" role="alert">{error.message}</div>,
  notFoundComponent: () => <div className="glass m-4 p-6">Card not found.</div>,
});

const rarityClass: Record<string, string> = {
  common: "rarity-common",
  rare: "rarity-rare",
  epic: "rarity-epic",
  legendary: "rarity-legendary",
  mythic: "rarity-mythic",
};

type Owned = {
  id: string;
  quantity: number;
  level: number;
  xp: number;
  rarity_id: string | null;
  first_pulled_at: string | null;
  item: {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    power: number;
    serial: number | null;
    created_at: string | null;
    times_used: number | null;
    wins: number | null;
    losses: number | null;
    base_hp: number;
    base_attack: number;
    base_defense: number;
    base_speed: number;
    crit_chance: number;
    ability_power: number;
    stat_growth: number;
    element: string;
    passive_ability: string | null;
    active_ability: string | null;
    evolution_stage: number;
    rarity_id: string | null;
    fandom: { name: string; slug: string } | null;
    category: { name: string; slug: string } | null;
  };
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? "").join("");
}

function CardPage() {
  const { userItemId } = Route.useParams();
  const router = useRouter();
  const [card, setCard] = useState<Owned | null>(null);
  const [rarities, setRarities] = useState<RarityConfig[]>([]);
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [gold, setGold] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [evolving, setEvolving] = useState(false);
  const [popup, setPopup] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [{ data: ui }, r, s, { data: p }] = await Promise.all([
      supabase
        .from("user_items")
        .select(
          "id,quantity,level,xp,rarity_id,first_pulled_at,item:items(id,name,description,image_url,power,serial,created_at,times_used,wins,losses,base_hp,base_attack,base_defense,base_speed,crit_chance,ability_power,stat_growth,element,passive_ability,active_ability,evolution_stage,rarity_id,fandom:fandoms(name,slug),category:categories(name,slug))",
        )
        .eq("id", userItemId)
        .eq("user_id", u.user.id)
        .maybeSingle(),
      fetchRarities(),
      fetchGameSettings(),
      supabase.from("profiles").select("gold").eq("id", u.user.id).maybeSingle(),
    ]);
    setCard((ui as unknown as Owned) ?? null);
    setRarities(r);
    setSettings(s);
    setGold(p?.gold ?? 0);
  }, [userItemId]);

  useEffect(() => { void load(); }, [load]);

  const rarity = useMemo(() => {
    if (!card) return null;
    const id = card.rarity_id ?? card.item.rarity_id;
    return rarities.find((r) => r.id === id) ?? null;
  }, [card, rarities]);

  const nextRarity = useMemo(
    () => (rarity?.next_rarity_id ? rarities.find((r) => r.id === rarity.next_rarity_id) ?? null : null),
    [rarity, rarities],
  );

  const stats = useMemo(
    () => (card ? effectiveStats(card.item, card.level, rarity?.stat_multiplier ?? 1) : null),
    [card, rarity],
  );
  const nextStats = useMemo(
    () => (card && settings && card.level < settings.max_card_level
      ? effectiveStats(card.item, card.level + 1, rarity?.stat_multiplier ?? 1)
      : null),
    [card, rarity, settings],
  );

  const url = useResolvedImage(card?.item.image_url);

  if (!card || !settings || !stats) {
    return <div className="glass m-4 p-8 text-center opacity-70">Loading card…</div>;
  }

  const slug = (rarity?.slug ?? "common").toLowerCase();
  const cls = rarityClass[slug] ?? "rarity-common";
  const cost = upgradeCost(card.level, settings);
  const maxed = card.level >= settings.max_card_level;
  const xpPct = Math.min(100, Math.round((card.xp / Math.max(1, cost.xp)) * 100));
  const el = elementMeta(card.item.element);
  const colNum = collectionNumber(card.item.fandom?.slug, card.item.serial);
  const needCopies = rarity?.evolve_copies_required ?? null;
  const missing = needCopies ? Math.max(0, needCopies - card.quantity) : 0;
  const canEvolve = !!nextRarity && !!needCopies && missing === 0 && gold >= (rarity?.evolve_gold_cost ?? 0) && card.xp >= (rarity?.evolve_xp_cost ?? 0);

  async function doUpgrade() {
    setBusy(true); setMsg(null);
    try {
      const r = await upgradeCard(card!.id);
      setPopup(`Level ${r.level} reached!`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upgrade failed");
    } finally { setBusy(false); }
  }

  async function doEvolve() {
    setBusy(true); setMsg(null); setEvolving(true);
    try {
      const r = await evolveCard(card!.id);
      await new Promise((res) => setTimeout(res, 1100));
      setPopup(`Evolved to ${r.rarity_name}!`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Evolution failed");
    } finally {
      setEvolving(false);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <button className="btn-ghost !py-1.5 !px-3 flex items-center gap-2 text-sm" onClick={() => router.history.back()}>
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-yellow-300"><Coins size={14} /> {gold.toLocaleString()}</span>
          <span className="font-mono text-xs opacity-60">{colNum}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,320px)_1fr]">
        {/* Card visual */}
        <div className="[perspective:1400px]">
          <div
            className={`relative aspect-[3/4] w-full cursor-pointer transition-transform duration-700 [transform-style:preserve-3d] ${evolving ? "animate-evolve-shake" : ""}`}
            style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
            onClick={() => setFlipped((f) => !f)}
          >
            <div className="absolute inset-0 [backface-visibility:hidden]">
              <div className={`glass ${cls} flex h-full w-full flex-col overflow-hidden p-3`}>
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-85">
                  <span>{rarity?.name ?? "Common"}</span>
                  <span style={{ color: el.color }}>{el.icon} {card.item.element}</span>
                </div>
                <div
                  className="mt-2 flex-1 min-h-0 overflow-hidden rounded-md flex items-center justify-center"
                  style={url ? undefined : { background: rarityGradient(slug) }}
                >
                  {url ? (
                    <img src={url} alt={card.item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-white/90">
                      <Sparkles className="mb-2 opacity-70" size={36} />
                      <div className="text-6xl font-black tracking-widest drop-shadow-lg">{initials(card.item.name) || "★"}</div>
                    </div>
                  )}
                </div>
                <div className="mt-3">
                  <div className="text-lg font-bold leading-tight">{card.item.name}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] opacity-80">
                    <span>{card.item.fandom?.name}</span>
                    <span className="font-bold text-primary">⚡ {stats.power.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <div className={`glass ${cls} flex h-full w-full flex-col gap-2 overflow-auto p-4 text-xs`}>
                <div className="text-[10px] uppercase tracking-widest opacity-60">Lore</div>
                <p className="opacity-85">{card.item.description ?? "No lore recorded yet."}</p>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <Fact k="Collection #" v={colNum} />
                  <Fact k="Card ID" v={card.item.id.slice(0, 8)} />
                  <Fact k="Battles" v={String(card.item.times_used ?? 0)} />
                  <Fact k="Wins" v={String(card.item.wins ?? 0)} />
                  <Fact k="Losses" v={String(card.item.losses ?? 0)} />
                  <Fact k="Copies" v={`×${card.quantity}`} />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-2 text-center text-[11px] opacity-50">Tap card to flip</div>
        </div>

        {/* Details */}
        <div className="space-y-3">
          <section className="glass p-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest opacity-60">{card.item.category?.name} · {card.item.fandom?.name}</div>
                <h1 className="text-2xl font-black leading-tight">{card.item.name}</h1>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-widest opacity-60">Level</div>
                <div className="text-2xl font-black text-primary">{card.level}<span className="text-sm opacity-50">/{settings.max_card_level}</span></div>
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px] opacity-70">
                <span>XP</span>
                <span>{card.xp.toLocaleString()} / {cost.xp.toLocaleString()}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/40">
                <div className="xp-fill h-full rounded-full" style={{ width: `${maxed ? 100 : xpPct}%` }} />
              </div>
            </div>
          </section>

          <section className="glass grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
            <Stat label="HP" value={stats.hp} next={nextStats?.hp} />
            <Stat label="Attack" value={stats.attack} next={nextStats?.attack} />
            <Stat label="Defense" value={stats.defense} next={nextStats?.defense} />
            <Stat label="Speed" value={stats.speed} next={nextStats?.speed} />
            <Stat label="Crit %" value={stats.crit} />
            <Stat label="Ability Pwr" value={stats.abilityPower} next={nextStats?.abilityPower} />
          </section>

          <section className="glass space-y-2 p-4 text-sm">
            <Ability title="Passive Ability" text={card.item.passive_ability} />
            <Ability title="Active Ability" text={card.item.active_ability} />
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="opacity-60">Element</span>
              <span style={{ color: el.color }}>{el.icon} {card.item.element}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="opacity-60">Copies owned</span>
              <span className="font-semibold">×{card.quantity}</span>
            </div>
          </section>

          {/* Evolution */}
          <section className="glass p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-widest opacity-80">Evolution</h2>
              <span className="text-xs opacity-60">
                {rarity?.name ?? "Common"} {nextRarity ? `→ ${nextRarity.name}` : "· Max rarity"}
              </span>
            </div>
            {nextRarity && needCopies ? (
              <>
                <div className="mb-1 flex justify-between text-[11px] opacity-70">
                  <span>Duplicates</span>
                  <span>{Math.min(card.quantity, needCopies)} / {needCopies}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/40">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, (card.quantity / needCopies) * 100)}%`, background: nextRarity.glow_color }}
                  />
                </div>
                <div className="mt-2 text-xs opacity-70">
                  Cost: <Coins size={11} className="inline" /> {rarity?.evolve_gold_cost.toLocaleString()} gold
                  {rarity && rarity.evolve_xp_cost > 0 ? ` · ${rarity.evolve_xp_cost} XP` : ""} · stat multiplier ×{nextRarity.stat_multiplier}
                </div>
                {missing > 0 && (
                  <div className="mt-2 text-xs text-amber-300">Need {missing} more {missing === 1 ? "copy" : "copies"} to evolve.</div>
                )}
              </>
            ) : (
              <div className="text-xs opacity-70">This card has reached its final form.</div>
            )}
          </section>

          {msg && <div className="glass border-destructive/50 p-3 text-sm text-destructive-foreground">{msg}</div>}

          <div className="flex flex-wrap gap-2">
            <button className="btn-primary flex items-center gap-2" disabled={busy || maxed || gold < cost.gold || card.xp < cost.xp} onClick={doUpgrade}>
              <ChevronsUp size={16} />
              {maxed ? "Max level" : `Upgrade · ${cost.gold.toLocaleString()}g / ${cost.xp} XP`}
            </button>
            <button className="btn-ghost flex items-center gap-2" disabled={busy || !canEvolve} onClick={doEvolve}>
              <Zap size={16} />
              {nextRarity ? `Evolve to ${nextRarity.name}` : "Max rarity"}
            </button>
            <Link to="/collection" className="btn-ghost text-sm">Back to collection</Link>
          </div>
        </div>
      </div>

      {evolving && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="animate-evolve-burst h-64 w-64 rounded-full"
            style={{ background: `radial-gradient(circle, ${nextRarity?.glow_color ?? "#fff"} 0%, transparent 70%)` }}
          />
        </div>
      )}

      {popup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setPopup(null)}>
          <div className="glass animate-victory max-w-xs p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <Sparkles className="mx-auto mb-2 text-primary" size={36} />
            <div className="text-lg font-black">{popup}</div>
            <div className="mt-1 text-xs opacity-70">{card.item.name}</div>
            <button className="btn-primary mt-4 w-full" onClick={() => setPopup(null)}>Nice!</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, next }: { label: string; value: number; next?: number }) {
  const delta = next != null ? next - value : 0;
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest opacity-60">{label}</div>
      <div className="text-lg font-bold">
        {value.toLocaleString()}
        {delta > 0 && <span className="ml-1 text-[11px] font-semibold text-emerald-400">+{delta}</span>}
      </div>
    </div>
  );
}

function Ability({ title, text }: { title: string; text: string | null }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest opacity-60">{title}</div>
      <div className="opacity-90">{text ?? "—"}</div>
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-widest opacity-60">{k}</div>
      <div className="truncate">{v}</div>
    </div>
  );
}
