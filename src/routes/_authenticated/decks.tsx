import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/db";
import { Check, Plus, Star, Trash2, X } from "lucide-react";
import { ItemCard } from "@/components/ItemCard";
import { effectiveStats, fetchGameSettings, fetchRarities, type GameSettings, type RarityConfig } from "@/lib/cards";

export const Route = createFileRoute("/_authenticated/decks")({
  head: () => ({
    meta: [
      { title: "Deck Builder · Fandom Arena" },
      { name: "description", content: "Build and manage your battle decks. Assign owned cards to deck presets and pick your active squad." },
      { property: "og:title", content: "Deck Builder · Fandom Arena" },
      { property: "og:description", content: "Build and manage your battle decks in Fandom Arena." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DecksPage,
});

type OwnedCard = {
  id: string;
  quantity: number;
  level: number;
  rarity_id: string | null;
  item: {
    id: string;
    name: string;
    image_url: string | null;
    power: number;
    base_hp: number;
    base_attack: number;
    base_defense: number;
    base_speed: number;
    crit_chance: number;
    ability_power: number;
    stat_growth: number;
    element: string | null;
    rarity_id: string | null;
    fandom: { name: string } | null;
    category: { name: string } | null;
  };
};

type Deck = { id: string; name: string; slot: number; is_active: boolean };
type DeckCard = { id: string; deck_id: string; user_item_id: string; position: number };

const SELECT =
  "id,quantity,level,rarity_id,item:items(id,name,image_url,power,base_hp,base_attack,base_defense,base_speed,crit_chance,ability_power,stat_growth,element,rarity_id,fandom:fandoms(name),category:categories(name))";

function DecksPage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [deckCards, setDeckCards] = useState<DeckCard[]>([]);
  const [owned, setOwned] = useState<OwnedCard[]>([]);
  const [rarities, setRarities] = useState<RarityConfig[]>([]);
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [activeDeckId, setActiveDeckId] = useState<string>("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [slotTarget, setSlotTarget] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [uid, setUid] = useState("");

  const deckSize = settings?.deck_size ?? 3;

  const load = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    setUid(u.user.id);
    const [d, oi, r, s] = await Promise.all([
      supabase.from("decks").select("id,name,slot,is_active").eq("user_id", u.user.id).order("slot"),
      supabase.from("user_items").select(SELECT).eq("user_id", u.user.id),
      fetchRarities(),
      fetchGameSettings(),
    ]);
    let list = (d.data as Deck[]) ?? [];
    if (list.length === 0) {
      const { data: created } = await supabase
        .from("decks")
        .insert([
          { user_id: u.user.id, name: "Deck A", slot: 1, is_active: true },
          { user_id: u.user.id, name: "Deck B", slot: 2, is_active: false },
        ])
        .select("id,name,slot,is_active");
      list = (created as Deck[]) ?? [];
    }
    setDecks(list);
    setOwned((oi.data as unknown as OwnedCard[]) ?? []);
    setRarities(r);
    setSettings(s);
    const ids = list.map((x) => x.id);
    if (ids.length) {
      const { data: dc } = await supabase.from("deck_cards").select("id,deck_id,user_item_id,position").in("deck_id", ids);
      setDeckCards((dc as DeckCard[]) ?? []);
    }
    setActiveDeckId((prev) => prev || list.find((x) => x.is_active)?.id || list[0]?.id || "");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rarityById = useMemo(() => new Map(rarities.map((r) => [r.id, r])), [rarities]);
  const currentCards = useMemo(
    () => deckCards.filter((c) => c.deck_id === activeDeckId).sort((a, b) => a.position - b.position),
    [deckCards, activeDeckId],
  );
  const ownedById = useMemo(() => new Map(owned.map((o) => [o.id, o])), [owned]);

  function statsOf(o: OwnedCard) {
    const rid = o.rarity_id ?? o.item.rarity_id;
    const mult = (rid && rarityById.get(rid)?.stat_multiplier) || 1;
    return effectiveStats(o.item, o.level ?? 1, mult);
  }

  const deckPower = currentCards.reduce((sum, c) => {
    const o = ownedById.get(c.user_item_id);
    return sum + (o ? statsOf(o).power : 0);
  }, 0);

  const usedCounts = useMemo(() => {
    const m = new Map<string, number>();
    deckCards.forEach((c) => m.set(c.user_item_id, (m.get(c.user_item_id) ?? 0) + 1));
    return m;
  }, [deckCards]);

  function copiesFree(o: OwnedCard) {
    return o.quantity - (usedCounts.get(o.id) ?? 0);
  }

  async function assign(userItemId: string, position: number) {
    setMsg(null);
    const existing = currentCards.find((c) => c.position === position);
    if (existing) await supabase.from("deck_cards").delete().eq("id", existing.id);
    const { error } = await supabase.from("deck_cards").insert({ deck_id: activeDeckId, user_item_id: userItemId, position });
    if (error) setMsg(error.message);
    setSlotTarget(null);
    await load();
  }

  async function removeAt(position: number) {
    const existing = currentCards.find((c) => c.position === position);
    if (!existing) return;
    await supabase.from("deck_cards").delete().eq("id", existing.id);
    await load();
  }

  async function makeActive(id: string) {
    if (!uid) return;
    await supabase.from("decks").update({ is_active: false }).eq("user_id", uid);
    await supabase.from("decks").update({ is_active: true }).eq("id", id);
    await load();
  }

  async function addDeck() {
    if (!uid) return;
    const slot = Math.max(0, ...decks.map((d) => d.slot)) + 1;
    const { error } = await supabase
      .from("decks")
      .insert({ user_id: uid, name: `Deck ${String.fromCharCode(64 + slot)}`, slot, is_active: false });
    if (error) setMsg(error.message);
    await load();
  }

  async function deleteDeck(id: string) {
    await supabase.from("decks").delete().eq("id", id);
    if (activeDeckId === id) setActiveDeckId("");
    await load();
  }

  async function saveRename(id: string) {
    const name = renameValue.trim();
    if (name) await supabase.from("decks").update({ name }).eq("id", id);
    setRenaming(null);
    await load();
  }

  const selectable = owned.filter((o) => copiesFree(o) > 0 || currentCards.some((c) => c.user_item_id === o.id));

  return (
    <div className="space-y-4 pb-24">
      <section className="glass p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold">🃏 Deck Builder</h1>
          <button className="btn-ghost text-xs" onClick={addDeck}>
            <Plus size={14} className="inline" /> New deck
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {decks.map((d) => (
            <div
              key={d.id}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs ring-1 transition ${
                activeDeckId === d.id ? "bg-primary/20 ring-primary" : "bg-white/5 ring-white/10 hover:bg-white/10"
              }`}
            >
              {renaming === d.id ? (
                <>
                  <input
                    className="input-field !py-0.5 !px-2 !w-32 text-xs"
                    value={renameValue}
                    autoFocus
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveRename(d.id)}
                  />
                  <button onClick={() => saveRename(d.id)} aria-label="Save name">
                    <Check size={14} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setActiveDeckId(d.id)} onDoubleClick={() => { setRenaming(d.id); setRenameValue(d.name); }}>
                    {d.name}
                  </button>
                  {d.is_active && <Star size={12} className="text-primary" fill="currentColor" />}
                  {decks.length > 1 && (
                    <button className="opacity-50 hover:opacity-100" onClick={() => deleteDeck(d.id)} aria-label="Delete deck">
                      <Trash2 size={12} />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 text-[11px] opacity-60">Double-tap a deck name to rename it.</div>
        {msg && <div className="mt-3 rounded-md bg-destructive/20 px-3 py-2 text-xs ring-1 ring-destructive/40">{msg}</div>}
      </section>

      <section className="glass p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold opacity-80">
            {decks.find((d) => d.id === activeDeckId)?.name ?? "Deck"} · {currentCards.length}/{deckSize}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-primary">⚡ {deckPower.toLocaleString()}</span>
            {activeDeckId && !decks.find((d) => d.id === activeDeckId)?.is_active && (
              <button className="btn-primary !py-1 !px-3 text-xs" onClick={() => makeActive(activeDeckId)}>
                Set active
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {Array.from({ length: deckSize }, (_, i) => i + 1).map((pos) => {
            const dc = currentCards.find((c) => c.position === pos);
            const o = dc ? ownedById.get(dc.user_item_id) : undefined;
            return (
              <div
                key={pos}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) assign(id, pos);
                }}
                className="relative"
              >
                {o ? (
                  <>
                    <ItemCard
                      name={o.item.name}
                      imageUrl={o.item.image_url}
                      power={statsOf(o).power}
                      rarityName={rarityById.get(o.rarity_id ?? o.item.rarity_id ?? "")?.name}
                      raritySlug={rarityById.get(o.rarity_id ?? o.item.rarity_id ?? "")?.slug}
                      fandomName={o.item.fandom?.name}
                      size="sm"
                      onClick={() => setSlotTarget(pos)}
                    />
                    <button
                      className="absolute -right-1 -top-1 rounded-full bg-black/70 p-1 ring-1 ring-white/20"
                      onClick={() => removeAt(pos)}
                      aria-label="Remove card"
                    >
                      <X size={12} />
                    </button>
                    <div className="mt-1 text-center text-[10px] opacity-60">Lv {o.level ?? 1}</div>
                  </>
                ) : (
                  <button
                    onClick={() => setSlotTarget(pos)}
                    className="glass flex aspect-[3/4] w-full flex-col items-center justify-center gap-1 border-dashed text-xs opacity-60 hover:opacity-100"
                  >
                    <Plus size={20} />
                    Slot {pos}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="glass p-4">
        <h2 className="mb-2 text-sm font-semibold opacity-80">
          Your cards {slotTarget ? `· tap one for slot ${slotTarget}` : "· drag onto a slot"}
        </h2>
        {selectable.length === 0 ? (
          <div className="p-4 text-sm opacity-70">Pull some cards first to build a deck.</div>
        ) : (
          <div className="grid max-h-[460px] grid-cols-2 gap-2 overflow-auto sm:grid-cols-4">
            {selectable
              .slice()
              .sort((a, b) => statsOf(b).power - statsOf(a).power)
              .map((o) => {
                const inDeck = currentCards.some((c) => c.user_item_id === o.id);
                const r = rarityById.get(o.rarity_id ?? o.item.rarity_id ?? "");
                return (
                  <div
                    key={o.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", o.id)}
                    className={inDeck ? "opacity-50" : ""}
                  >
                    <ItemCard
                      name={o.item.name}
                      imageUrl={o.item.image_url}
                      power={statsOf(o).power}
                      rarityName={r?.name}
                      raritySlug={r?.slug}
                      fandomName={o.item.fandom?.name}
                      quantity={o.quantity}
                      size="sm"
                      selected={inDeck}
                      onClick={() => {
                        const pos = slotTarget ?? Array.from({ length: deckSize }, (_, i) => i + 1).find((p) => !currentCards.some((c) => c.position === p));
                        if (pos) assign(o.id, pos);
                      }}
                    />
                    <div className="mt-1 text-center text-[10px] opacity-60">
                      Lv {o.level ?? 1} · {copiesFree(o)} free
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}
