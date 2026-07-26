import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/db";
import { ItemCard } from "@/components/ItemCard";
import { todayUtc } from "@/lib/game";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile · Fandom Arena" },
      { name: "description", content: "Your stats, battles, and recent pulls." },
    ],
  }),
  component: ProfilePage,
});

type FullItem = {
  id: string; name: string; description: string | null; image_url: string | null; power: number;
  fandom: { name: string } | null; category: { name: string } | null; rarity: { name: string; slug: string } | null;
};

function ProfilePage() {
  const [profile, setProfile] = useState<{ username: string; battles_won: number; battles_lost: number; favorite_fandom: string | null } | null>(null);
  const [favInput, setFavInput] = useState("");
  const [collectionCount, setCollectionCount] = useState(0);
  const [highest, setHighest] = useState<FullItem | null>(null);
  const [recent, setRecent] = useState<FullItem[]>([]);

  async function load() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [p, mine, pulls] = await Promise.all([
      supabase.from("profiles").select("username,battles_won,battles_lost,favorite_fandom").eq("id", u.user.id).maybeSingle(),
      supabase
        .from("user_items")
        .select("quantity,item:items(id,name,description,image_url,power,fandom:fandoms(name),category:categories(name),rarity:rarities(name,slug))")
        .eq("user_id", u.user.id),
      supabase
        .from("daily_pulls")
        .select("item:items(id,name,description,image_url,power,fandom:fandoms(name),category:categories(name),rarity:rarities(name,slug))")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);
    setProfile((p.data as typeof profile) ?? null);
    setFavInput(p.data?.favorite_fandom ?? "");
    const items = ((mine.data as unknown as { item: FullItem; quantity: number }[]) ?? []).map((r) => r.item);
    setCollectionCount(items.length);
    setHighest(items.reduce((m, it) => ((it.power ?? 0) > (m?.power ?? 0) ? it : m), null as FullItem | null));
    setRecent(((pulls.data as unknown as { item: FullItem }[]) ?? []).map((r) => r.item));
  }
  useEffect(() => { load(); }, []);

  async function saveFav() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    await supabase.from("profiles").update({ favorite_fandom: favInput || null }).eq("id", u.user.id);
    load();
  }

  return (
    <div className="space-y-4 pb-8">
      <section className="glass p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-2xl font-black">
            {profile?.username?.slice(0, 1).toUpperCase() ?? "?"}
          </div>
          <div>
            <div className="text-2xl font-black">@{profile?.username ?? "…"}</div>
            <div className="text-xs opacity-70">Today: {todayUtc()}</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
          <Stat label="Items collected" value={String(collectionCount)} />
          <Stat label="Battles won" value={String(profile?.battles_won ?? 0)} />
          <Stat label="Battles lost" value={String(profile?.battles_lost ?? 0)} />
          <Stat label="Highest item" value={highest?.name ?? "—"} sub={highest ? `⚡ ${highest.power}` : ""} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="text-xs uppercase opacity-70">Favorite fandom</label>
          <input value={favInput} onChange={(e) => setFavInput(e.target.value)} placeholder="Naruto" className="input-field !w-auto" />
          <button className="btn-ghost" onClick={saveFav}>Save</button>
        </div>
      </section>

      <section className="glass p-5">
        <h2 className="mb-3 font-semibold">Recent pulls</h2>
        {recent.length === 0 ? (
          <div className="text-sm opacity-70">No pulls yet.</div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recent.map((it, i) => (
              <ItemCard
                key={it.id + i}
                name={it.name}
                imageUrl={it.image_url}
                power={it.power}
                rarityName={it.rarity?.name}
                fandomName={it.fandom?.name}
                size="sm"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="glass !p-3">
      <div className="text-[10px] uppercase opacity-70">{label}</div>
      <div className="truncate font-bold">{value}</div>
      {sub && <div className="text-[10px] opacity-60">{sub}</div>}
    </div>
  );
}
