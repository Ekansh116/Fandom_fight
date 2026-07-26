import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/db";
import { performPull, todayUtc } from "@/lib/game";
import { ItemCard } from "@/components/ItemCard";
import { Sparkles, Trophy, Users2, Flame } from "lucide-react";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({
    meta: [
      { title: "Home · Fandom Arena" },
      { name: "description", content: "Your daily pulls, leaderboards, and live community feed." },
    ],
  }),
  component: HomePage,
});

type FeedRow = { id: string; message: string; created_at: string; type: string };
type PullRow = { id: string; user_id: string; power: number; slot: number; item_id: string; pull_date: string };
type ItemFull = {
  id: string; name: string; description: string | null; image_url: string | null; power: number;
  fandom: { name: string } | null; category: { name: string } | null; rarity: { name: string; slug: string } | null;
};
type DailyBoardRow = { user_id: string; username: string; daily_power: number; top_item_name: string | null; top_item_rarity: string | null };
type LifetimeBoardRow = { user_id: string; username: string; lifetime_power: number; total_items: number; battles_won: number };

function HomePage() {
  const [uid, setUid] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [todayPulls, setTodayPulls] = useState<PullRow[]>([]);
  const [feed, setFeed] = useState<FeedRow[]>([]);
  const [dailyBoard, setDailyBoard] = useState<DailyBoardRow[]>([]);
  const [lifetimeBoard, setLifetimeBoard] = useState<LifetimeBoardRow[]>([]);
  const [pulling, setPulling] = useState(false);
  const [reveal, setReveal] = useState<ItemFull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState<number>(1);
  const presenceRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const dailyRank = useMemo(() => {
    const i = dailyBoard.findIndex((r) => r.user_id === uid);
    return i >= 0 ? i + 1 : null;
  }, [dailyBoard, uid]);
  const lifetimeRank = useMemo(() => {
    const i = lifetimeBoard.findIndex((r) => r.user_id === uid);
    return i >= 0 ? i + 1 : null;
  }, [lifetimeBoard, uid]);

  async function loadAll(userId: string) {
    const today = todayUtc();
    const [pullsRes, feedRes, dailyRes, lifeRes] = await Promise.all([
      supabase.from("daily_pulls").select("*").eq("user_id", userId).eq("pull_date", today).order("slot"),
      supabase.from("feed_events").select("id,message,created_at,type").order("created_at", { ascending: false }).limit(20),
      supabase.rpc("get_daily_leaderboard"),
      supabase.rpc("get_lifetime_leaderboard"),
    ]);
    setTodayPulls((pullsRes.data ?? []) as PullRow[]);
    setFeed((feedRes.data ?? []) as FeedRow[]);
    setDailyBoard((dailyRes.data ?? []) as DailyBoardRow[]);
    setLifetimeBoard((lifeRes.data ?? []) as LifetimeBoardRow[]);
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user || !alive) return;
      setUid(u.user.id);
      const { data: p } = await supabase.from("profiles").select("username").eq("id", u.user.id).maybeSingle();
      setUsername(p?.username ?? "");
      await loadAll(u.user.id);

      // Realtime: feed + pulls
      const ch = supabase
        .channel("home-live")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "feed_events" }, (payload: any) => {
          setFeed((f) => [payload.new as FeedRow, ...f].slice(0, 30));
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "daily_pulls" }, () => {
          loadAll(u.user!.id);
        })
        .subscribe();

      // Presence
      const pres = supabase.channel("presence:online", { config: { presence: { key: u.user.id } } });
      pres
        .on("presence", { event: "sync" }, () => {
          const state = pres.presenceState();
          setOnline(Object.keys(state).length);
        })
        .subscribe(async (status: any) => {
          if (status === "SUBSCRIBED") {
            await pres.track({ username: p?.username ?? "player", online_at: new Date().toISOString() });
          }
        });
      presenceRef.current = pres;

      return () => {
        supabase.removeChannel(ch);
        supabase.removeChannel(pres);
      };
    })();
    return () => {
      alive = false;
      if (presenceRef.current) supabase.removeChannel(presenceRef.current);
    };
  }, []);

  async function doPull() {
    setError(null);
    setPulling(true);
    try {
      const res = await performPull();
      // fetch full item details for reveal
      const { data } = await supabase
        .from("items")
        .select("id,name,description,image_url,power,fandom:fandoms(name),category:categories(name),rarity:rarities(name,slug)")
        .eq("id", res.item_id)
        .maybeSingle();
      setReveal((data as unknown as ItemFull) ?? null);
      await loadAll(uid);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pull failed");
    } finally {
      setPulling(false);
    }
  }

  const remaining = Math.max(0, 4 - todayPulls.length);
  const todayScore = todayPulls.reduce((s, p) => s + p.power, 0);

  return (
    <div className="space-y-6 pb-8">
      <section className="glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest opacity-70">Welcome back</div>
            <h1 className="text-2xl font-black">@{username}</h1>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Badge icon={<Trophy size={14} />} label="Daily rank" value={dailyRank ? `#${dailyRank}` : "—"} />
            <Badge icon={<Flame size={14} />} label="Today's power" value={todayScore.toLocaleString()} />
            <Badge icon={<Trophy size={14} />} label="Lifetime rank" value={lifetimeRank ? `#${lifetimeRank}` : "—"} />
            <Badge icon={<Users2 size={14} />} label="Online" value={String(online)} />
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="text-sm opacity-80">Daily free pulls</div>
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-3 w-10 rounded-full ${i < todayPulls.length ? "bg-primary/40" : "bg-primary"} transition`}
              />
            ))}
          </div>
          <button className="btn-primary flex items-center gap-2" onClick={doPull} disabled={pulling || remaining === 0}>
            <Sparkles size={18} /> {remaining === 0 ? "Come back tomorrow" : pulling ? "Pulling…" : `Pull (${remaining} left)`}
          </button>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
      </section>

      {reveal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={() => setReveal(null)}>
          <div className="w-full max-w-xs" onClick={(e) => e.stopPropagation()}>
            <ItemCard
              name={reveal.name}
              description={reveal.description}
              imageUrl={reveal.image_url}
              power={reveal.power}
              rarityName={reveal.rarity?.name}
              fandomName={reveal.fandom?.name}
              categoryName={reveal.category?.name}
              size="lg"
              reveal
            />
            <button className="btn-ghost mt-3 w-full" onClick={() => setReveal(null)}>Awesome</button>
          </div>
        </div>
      )}

      <section className="glass p-5 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-widest opacity-70">Leaderboards</div>
          <div className="font-semibold">See where you stand</div>
          <div className="text-xs opacity-60 mt-1">
            Daily {dailyRank ? `#${dailyRank}` : "—"} · Lifetime {lifetimeRank ? `#${lifetimeRank}` : "—"}
          </div>
        </div>
        <Link to="/leaderboards" className="btn-primary flex items-center gap-2">
          <Trophy size={16} /> View Full Leaderboards
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <MiniBoard
          title="🏆 Top 5 Daily"
          rows={dailyBoard.slice(0, 5).map((r) => ({
            user_id: r.user_id,
            username: r.username,
            right: `⚡ ${r.daily_power.toLocaleString()}`,
            sub: r.top_item_name ? `⭐ ${r.top_item_name}` : undefined,
          }))}
          me={uid}
        />
        <MiniBoard
          title="👑 Top 5 Lifetime"
          rows={lifetimeBoard.slice(0, 5).map((r) => ({
            user_id: r.user_id,
            username: r.username,
            right: `⚡ ${r.lifetime_power.toLocaleString()}`,
            sub: `${r.total_items} items · ${r.battles_won} wins`,
          }))}
          me={uid}
        />
      </section>

      <section className="glass p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><Flame size={16} /> Community Feed</h2>
        {feed.length === 0 ? (
          <div className="text-sm opacity-70">No events yet. Pull something Mythic to make history 🔥</div>
        ) : (
          <ul className="space-y-2 text-sm">
            {feed.map((f) => (
              <li key={f.id} className="glass !border-white/10 !bg-white/5 px-3 py-2">
                {f.message}
                <span className="ml-2 text-[10px] opacity-60">{new Date(f.created_at).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Badge({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass !p-2 flex items-center gap-2 px-3">
      <span className="opacity-70">{icon}</span>
      <span className="text-xs opacity-70">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}

function MiniBoard({
  title,
  rows,
  me,
}: {
  title: string;
  rows: { user_id: string; username: string; right: string; sub?: string }[];
  me: string;
}) {
  return (
    <div className="glass p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <div className="text-sm opacity-70">Nothing here yet.</div>
      ) : (
        <ol className="space-y-1 text-sm">
          {rows.map((r, i) => (
            <li
              key={r.user_id}
              className={`flex items-center justify-between rounded-md px-2 py-1.5 ${
                r.user_id === me ? "bg-primary/15 ring-1 ring-primary/40" : "hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-6 text-right opacity-60">{i + 1}</span>
                <span className="font-medium">@{r.username}</span>
              </div>
              <div className="text-right">
                <div className="font-bold">{r.right}</div>
                {r.sub && <div className="text-[10px] opacity-60">{r.sub}</div>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
