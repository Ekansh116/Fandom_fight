import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/db";
import {
  createBattleRoom,
  findOpponent,
  joinBattleRoom,
  resolveBattle,
  type BattleLogEntry,
  type BattleMode,
  type BattleResult,
  type Combatant,
} from "@/lib/battle";
import { rarityGradient, useResolvedImage } from "@/lib/cardImage";
import { elementMeta } from "@/lib/cards";
import { Copy, Swords, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/battle")({
  head: () => ({
    meta: [
      { title: "Battle Arena · Fandom Arena" },
      { name: "description", content: "Fight 3v3 auto-battles with your deck. Random matches, friend challenges, private rooms and ranked play." },
      { property: "og:title", content: "Battle Arena · Fandom Arena" },
      { property: "og:description", content: "Fight 3v3 auto-battles, earn gold, XP and rank points." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BattlePage,
});

type Opp = { id: string; username: string };
type MatchRow = {
  id: string;
  created_at: string;
  mode: string;
  is_draw: boolean;
  winner_id: string | null;
  challenger_id: string;
  opponent_id: string;
  challenger_damage: number;
  opponent_damage: number;
  rounds: number;
  duration_ms: number;
  rewards: { gold?: number; xp?: number; battle_points?: number; rank_points?: number } | null;
  challenger: { username: string } | null;
  opponent: { username: string } | null;
};

const HISTORY_SELECT =
  "id,created_at,mode,is_draw,winner_id,challenger_id,opponent_id,challenger_damage,opponent_damage,rounds,duration_ms,rewards,challenger:profiles!battle_matches_challenger_id_fkey(username),opponent:profiles!battle_matches_opponent_id_fkey(username)";

function BattlePage() {
  const [uid, setUid] = useState("");
  const [opps, setOpps] = useState<Opp[]>([]);
  const [oppSel, setOppSel] = useState("");
  const [mode, setMode] = useState<BattleMode>("casual");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BattleResult | null>(null);
  const [history, setHistory] = useState<MatchRow[]>([]);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [deckReady, setDeckReady] = useState<boolean | null>(null);

  const loadHistory = useCallback(async (id: string) => {
    const { data } = await supabase
      .from("battle_matches")
      .select(HISTORY_SELECT)
      .or(`challenger_id.eq.${id},opponent_id.eq.${id}`)
      .order("created_at", { ascending: false })
      .limit(20);
    setHistory((data as unknown as MatchRow[]) ?? []);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setUid(u.user.id);
      const [pRes, dRes] = await Promise.all([
        supabase.from("profiles").select("id,username").neq("id", u.user.id).limit(100),
        supabase.from("decks").select("id,is_active").eq("user_id", u.user.id).eq("is_active", true).maybeSingle(),
      ]);
      setOpps((pRes.data as Opp[]) ?? []);
      if (dRes.data?.id) {
        const { count } = await supabase
          .from("deck_cards")
          .select("id", { count: "exact", head: true })
          .eq("deck_id", dRes.data.id);
        setDeckReady((count ?? 0) > 0);
      } else {
        setDeckReady(false);
      }
      loadHistory(u.user.id);
    })();
  }, [loadHistory]);

  async function run(fn: () => Promise<BattleResult>) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const r = await fn();
      setResult(r);
      if (uid) loadHistory(uid);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Battle failed");
    } finally {
      setBusy(false);
    }
  }

  async function fightSelected() {
    if (!oppSel) return;
    run(() => resolveBattle(oppSel, mode));
  }

  async function randomMatch() {
    setBusy(true);
    setError(null);
    try {
      const op = await findOpponent(mode);
      setOppSel(op.user_id);
      setBusy(false);
      run(() => resolveBattle(op.user_id, mode));
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "Matchmaking failed");
    }
  }

  async function makeRoom() {
    setError(null);
    try {
      const r = await createBattleRoom(mode);
      setRoomCode(r.code);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create room");
    }
  }

  return (
    <div className="space-y-4 pb-24">
      <section className="glass p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold">⚔ Battle Arena</h1>
          <Link to="/decks" className="btn-ghost text-xs">
            Deck builder
          </Link>
        </div>

        {deckReady === false && (
          <div className="mt-3 rounded-md bg-destructive/20 px-3 py-2 text-xs ring-1 ring-destructive/40">
            You need an active deck with cards before fighting.{" "}
            <Link to="/decks" className="underline">
              Build one
            </Link>
            .
          </div>
        )}

        <div className="mt-3 flex gap-2">
          {(["casual", "ranked"] as BattleMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1.5 text-xs capitalize ring-1 transition ${
                mode === m ? "bg-primary/20 ring-primary" : "bg-white/5 ring-white/10"
              }`}
            >
              {m} match
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button className="btn-primary" disabled={busy} onClick={randomMatch}>
            <Swords size={14} className="mr-1 inline" /> {busy ? "Matching…" : "Random match"}
          </button>
          <div className="flex gap-2">
            <select className="input-field flex-1" value={oppSel} onChange={(e) => setOppSel(e.target.value)}>
              <option value="">Challenge a friend…</option>
              {opps.map((o) => (
                <option key={o.id} value={o.id}>
                  @{o.username}
                </option>
              ))}
            </select>
            <button className="btn-primary" disabled={busy || !oppSel} onClick={fightSelected}>
              Fight
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <button className="btn-ghost text-xs" onClick={makeRoom}>
              <Users size={14} className="mr-1 inline" /> Create private room
            </button>
            {roomCode && (
              <button
                className="flex items-center gap-1 rounded-md bg-primary/15 px-2 py-1 font-mono text-sm ring-1 ring-primary/40"
                onClick={() => navigator.clipboard?.writeText(roomCode)}
              >
                {roomCode} <Copy size={12} />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <input
              className="input-field flex-1 font-mono uppercase"
              placeholder="Room code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            />
            <button className="btn-primary" disabled={busy || joinCode.length < 4} onClick={() => run(() => joinBattleRoom(joinCode))}>
              Join
            </button>
          </div>
        </div>

        {error && <div className="mt-3 rounded-md bg-destructive/20 px-3 py-2 text-sm ring-1 ring-destructive/40">{error}</div>}
      </section>

      {result && <BattleArena key={result.match_id} result={result} uid={uid} onClose={() => setResult(null)} />}

      <section className="glass p-4">
        <h2 className="mb-3 text-lg font-bold">Battle history</h2>
        {history.length === 0 ? (
          <div className="text-sm opacity-70">No battles yet.</div>
        ) : (
          <ul className="space-y-1 text-sm">
            {history.map((b) => {
              const isChallenger = b.challenger_id === uid;
              const opponentName = isChallenger ? b.opponent?.username : b.challenger?.username;
              const outcome = b.is_draw ? "🤝 Draw" : b.winner_id === uid ? "🏆 Win" : "💀 Loss";
              const dmg = isChallenger ? b.challenger_damage : b.opponent_damage;
              return (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-white/5">
                  <span className="min-w-0 flex-1 truncate">
                    vs @{opponentName ?? "?"} <span className="text-[10px] uppercase opacity-50">{b.mode}</span>
                  </span>
                  <span className="font-mono text-xs opacity-70">{dmg} dmg · {b.rounds}r · {(b.duration_ms / 1000).toFixed(1)}s</span>
                  <span className="text-xs opacity-70">
                    {b.rewards?.gold ? `+${b.rewards.gold}g` : ""} {b.rewards?.xp ? `+${b.rewards.xp}xp` : ""}
                    {b.rewards?.rank_points ? ` ${b.rewards.rank_points > 0 ? "+" : ""}${b.rewards.rank_points}RP` : ""}
                  </span>
                  <span className="text-xs">{outcome}</span>
                  <span className="w-full text-[10px] opacity-40 sm:w-auto">{new Date(b.created_at).toLocaleString()}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------------- Animated replay ---------------- */

type Floaty = { id: number; side: "c" | "o"; idx: number; text: string; crit: boolean };

function BattleArena({ result, uid, onClose }: { result: BattleResult; uid: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [c, setC] = useState<Combatant[]>(() => result.challenger_cards.map((x) => ({ ...x, hp: x.max_hp })));
  const [o, setO] = useState<Combatant[]>(() => result.opponent_cards.map((x) => ({ ...x, hp: x.max_hp })));
  const [floats, setFloats] = useState<Floaty[]>([]);
  const [attacking, setAttacking] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const floatId = useRef(0);

  useEffect(() => {
    if (step >= result.log.length) {
      const t = setTimeout(() => setDone(true), 400);
      return () => clearTimeout(t);
    }
    const entry: BattleLogEntry = result.log[step];
    const t = setTimeout(() => {
      const setter = entry.side === "c" ? setO : setC;
      setter((prev) => prev.map((card, i) => (i === entry.target ? { ...card, hp: entry.target_hp } : card)));
      setAttacking(`${entry.side}-${entry.attacker}`);
      const id = ++floatId.current;
      setFloats((f) => [
        ...f,
        { id, side: entry.side === "c" ? "o" : "c", idx: entry.target, text: `-${entry.damage}${entry.crit ? "!" : ""}`, crit: entry.crit },
      ]);
      setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 900);
      setTimeout(() => setAttacking(null), 300);
      setStep((s) => s + 1);
    }, 520);
    return () => clearTimeout(t);
  }, [step, result.log]);

  const won = result.is_draw ? null : result.winner_id === uid;

  return (
    <section className="glass overflow-hidden p-4">
      <div className="mb-2 flex items-center justify-between text-xs opacity-70">
        <span>
          Round {result.log[Math.min(step, result.log.length - 1)]?.round ?? 1} / {result.rounds}
        </span>
        <button className="btn-ghost !py-0.5 !px-2 text-xs" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="space-y-3">
        <Row cards={o} side="o" label="Opponent" floats={floats} attacking={attacking} />
        <div className="flex items-center justify-center gap-3 text-xs opacity-60">
          <span>⚔ {result.challenger_damage} dmg dealt</span>
          <span>·</span>
          <span>🛡 {result.opponent_damage} dmg taken</span>
        </div>
        <Row cards={c} side="c" label="Your squad" floats={floats} attacking={attacking} />
      </div>

      {done && (
        <div className="mt-4 animate-victory-in rounded-xl bg-black/40 p-4 text-center ring-1 ring-white/10">
          <div className="text-2xl font-black tracking-tight">
            {won === null ? "🤝 Draw" : won ? "🏆 Victory!" : "💀 Defeat"}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
            <span>🪙 +{result.rewards.gold}</span>
            <span>✨ +{result.rewards.xp} XP</span>
            {result.rewards.battle_points > 0 && <span>🎖 +{result.rewards.battle_points} BP</span>}
            {result.rewards.rank_points !== 0 && (
              <span className={result.rewards.rank_points > 0 ? "text-primary" : "text-destructive"}>
                {result.rewards.rank_points > 0 ? "+" : ""}
                {result.rewards.rank_points} RP
              </span>
            )}
          </div>
          {result.rewards.bonus && <div className="mt-1 text-xs text-primary">🎁 Bonus reward!</div>}
        </div>
      )}
    </section>
  );
}

function Row({
  cards,
  side,
  label,
  floats,
  attacking,
}: {
  cards: Combatant[];
  side: "c" | "o";
  label: string;
  floats: Floaty[];
  attacking: string | null;
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-widest opacity-50">{label}</div>
      <div className="grid grid-cols-3 gap-2">
        {cards.map((card, i) => (
          <Fighter
            key={card.user_item_id}
            card={card}
            floats={floats.filter((f) => f.side === side && f.idx === i)}
            attacking={attacking === `${side}-${i}`}
            hit={floats.some((f) => f.side === side && f.idx === i)}
            side={side}
          />
        ))}
      </div>
    </div>
  );
}

function Fighter({
  card,
  floats,
  attacking,
  hit,
  side,
}: {
  card: Combatant;
  floats: Floaty[];
  attacking: boolean;
  hit: boolean;
  side: "c" | "o";
}) {
  const url = useResolvedImage(card.image);
  const pct = Math.max(0, Math.round((card.hp / Math.max(1, card.max_hp)) * 100));
  const dead = card.hp <= 0;
  const el = elementMeta(card.element);
  return (
    <div
      className={`glass rarity-${card.rarity} relative overflow-visible p-1.5 transition ${dead ? "opacity-40 grayscale" : ""} ${
        attacking ? (side === "c" ? "animate-lunge-up" : "animate-lunge-down") : ""
      } ${hit ? "animate-hit-shake" : ""}`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-md" style={url ? undefined : { background: rarityGradient(card.rarity) }}>
        {url && <img src={url} alt={card.name} className="h-full w-full object-cover" />}
        <span className="absolute left-1 top-1 text-[10px]" title={card.element ?? "neutral"}>
          {el.icon}
        </span>
        {card.shield > 0 && <span className="absolute right-1 top-1 text-[10px]">🛡{card.shield}</span>}
        {floats.map((f) => (
          <span
            key={f.id}
            className={`animate-damage-float pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 font-black drop-shadow ${
              f.crit ? "text-lg text-yellow-300" : "text-sm text-red-300"
            }`}
          >
            {f.text}
          </span>
        ))}
      </div>
      <div className="mt-1 truncate text-[10px] font-semibold">{card.name}</div>
      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-black/50">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, background: pct > 50 ? "#22c55e" : pct > 25 ? "#eab308" : "#ef4444" }}
        />
      </div>
      <div className="mt-0.5 flex justify-between text-[9px] opacity-60">
        <span>Lv {card.level}</span>
        <span>{card.hp}/{card.max_hp}</span>
      </div>
    </div>
  );
}
