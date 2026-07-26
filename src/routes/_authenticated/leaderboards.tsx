import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/db";
import { Trophy, Crown, Sparkles, Package, Swords, Gem } from "lucide-react";

export const Route = createFileRoute("/_authenticated/leaderboards")({
  head: () => ({
    meta: [
      { title: "Leaderboards · Fandom Arena" },
      { name: "description", content: "Daily and lifetime leaderboards ranking every Fandom Arena player." },
      { property: "og:title", content: "Leaderboards · Fandom Arena" },
      { property: "og:description", content: "See the top pullers today and the all-time collection kings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LeaderboardsPage,
});

type Tab = "daily" | "lifetime";

type DailyRow = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  daily_power: number;
  top_item_name: string | null;
  top_item_image: string | null;
  top_item_rarity: string | null;
  top_item_power: number | null;
};

type LifetimeRow = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  lifetime_power: number;
  total_items: number;
  battles_won: number;
  rarest_item_name: string | null;
  rarest_item_image: string | null;
  rarest_item_rarity: string | null;
};

function LeaderboardsPage() {
  const [uid, setUid] = useState<string>("");
  const [tab, setTab] = useState<Tab>("daily");
  const [daily, setDaily] = useState<DailyRow[]>([]);
  const [lifetime, setLifetime] = useState<LifetimeRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [d, l] = await Promise.all([
      supabase.rpc("get_daily_leaderboard"),
      supabase.rpc("get_lifetime_leaderboard"),
    ]);
    setDaily((d.data ?? []) as DailyRow[]);
    setLifetime((l.data ?? []) as LifetimeRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) setUid(u.user.id);
      await loadAll();
    })();

    const ch = supabase
      .channel("leaderboards-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "daily_pulls" }, () => loadAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_items" }, () => loadAll())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles" }, () => loadAll())
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [loadAll]);

  const myDailyRank = useMemo(() => {
    const i = daily.findIndex((r) => r.user_id === uid);
    return i >= 0 ? i + 1 : null;
  }, [daily, uid]);
  const myLifetimeRank = useMemo(() => {
    const i = lifetime.findIndex((r) => r.user_id === uid);
    return i >= 0 ? i + 1 : null;
  }, [lifetime, uid]);

  return (
    <div className="space-y-5 pb-8">
      <section className="glass p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-widest opacity-70">Community</div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <Crown className="text-primary" size={24} /> Leaderboards
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="glass !p-2 px-3 flex items-center gap-2">
              <Trophy size={14} className="opacity-70" />
              <span className="opacity-70">Daily</span>
              <span className="font-bold">{myDailyRank ? `#${myDailyRank}` : "—"}</span>
            </div>
            <div className="glass !p-2 px-3 flex items-center gap-2">
              <Trophy size={14} className="opacity-70" />
              <span className="opacity-70">Lifetime</span>
              <span className="font-bold">{myLifetimeRank ? `#${myLifetimeRank}` : "—"}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 inline-flex glass !p-1 gap-1">
          <button
            onClick={() => setTab("daily")}
            className={`px-4 py-1.5 rounded-md text-sm transition ${tab === "daily" ? "bg-primary text-primary-foreground font-semibold" : "opacity-70 hover:opacity-100"}`}
          >
            🏆 Daily Rankings
          </button>
          <button
            onClick={() => setTab("lifetime")}
            className={`px-4 py-1.5 rounded-md text-sm transition ${tab === "lifetime" ? "bg-primary text-primary-foreground font-semibold" : "opacity-70 hover:opacity-100"}`}
          >
            👑 Lifetime Rankings
          </button>
        </div>
      </section>

      <section className="glass p-4 sm:p-5">
        {loading ? (
          <div className="text-sm opacity-70">Loading leaderboards…</div>
        ) : tab === "daily" ? (
          <DailyList rows={daily} uid={uid} />
        ) : (
          <LifetimeList rows={lifetime} uid={uid} />
        )}
      </section>
    </div>
  );
}

function medalFor(i: number) {
  return i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
}

function DailyList({ rows, uid }: { rows: DailyRow[]; uid: string }) {
  if (rows.length === 0) return <div className="text-sm opacity-70">No pulls today yet. Be the first!</div>;
  return (
    <ol className="space-y-1.5 text-sm">
      {rows.map((r, i) => (
        <li
          key={r.user_id}
          className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 ${
            r.user_id === uid ? "bg-primary/15 ring-1 ring-primary/40" : "hover:bg-white/5"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 text-right opacity-70 font-mono">{medalFor(i)}</span>
            <span className="font-medium truncate">@{r.username}</span>
          </div>
          <div className="text-right shrink-0">
            <div className="font-bold flex items-center justify-end gap-1"><Sparkles size={12} className="opacity-70" />{r.daily_power.toLocaleString()}</div>
            {r.top_item_name && (
              <div className="text-[10px] opacity-70 truncate max-w-[180px]">
                ⭐ {r.top_item_name}
                {r.top_item_rarity ? ` · ${r.top_item_rarity}` : ""}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function LifetimeList({ rows, uid }: { rows: LifetimeRow[]; uid: string }) {
  if (rows.length === 0) return <div className="text-sm opacity-70">Nothing here yet. Start collecting!</div>;
  return (
    <ol className="space-y-1.5 text-sm">
      {rows.map((r, i) => (
        <li
          key={r.user_id}
          className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 ${
            r.user_id === uid ? "bg-primary/15 ring-1 ring-primary/40" : "hover:bg-white/5"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 text-right opacity-70 font-mono">{medalFor(i)}</span>
            <span className="font-medium truncate">@{r.username}</span>
          </div>
          <div className="text-right shrink-0 space-y-0.5">
            <div className="font-bold flex items-center justify-end gap-1"><Sparkles size={12} className="opacity-70" />{r.lifetime_power.toLocaleString()}</div>
            <div className="text-[10px] opacity-70 flex items-center justify-end gap-2">
              <span className="flex items-center gap-1"><Package size={10} />{r.total_items}</span>
              <span className="flex items-center gap-1"><Swords size={10} />{r.battles_won}</span>
              {r.rarest_item_rarity && (
                <span className="flex items-center gap-1"><Gem size={10} />{r.rarest_item_rarity}</span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
