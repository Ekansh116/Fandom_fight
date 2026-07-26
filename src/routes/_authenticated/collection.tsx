import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/db";
import { ItemCard } from "@/components/ItemCard";
import { CardDetailModal, type CardDetail } from "@/components/CardDetailModal";

type Row = CardDetail;

export const Route = createFileRoute("/_authenticated/collection")({
  head: () => ({
    meta: [
      { title: "Collection · Fandom Arena" },
      { name: "description", content: "Your permanent collection of items across every fandom." },
    ],
  }),
  component: CollectionPage,
});

const RARITY_ORDER = ["mythic", "legendary", "epic", "rare", "common"];

function CollectionPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [allRows, setAllRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [rarity, setRarity] = useState<string>("all");
  const [fandom, setFandom] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<"power" | "rarity" | "name">("power");
  const [view, setView] = useState<"owned" | "all">("owned");
  const [totalItems, setTotalItems] = useState<number>(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const itemCols =
        "id,name,description,image_url,power,serial,created_at,times_used,wins,losses,fandom:fandoms(name,slug),category:categories(name,slug),rarity:rarities(name,slug,order_index)";
      const [{ data: mine }, { data: all, count }] = await Promise.all([
        supabase
          .from("user_items")
          .select(`id,quantity,first_pulled_at,item:items(${itemCols})`)
          .eq("user_id", u.user.id),
        supabase.from("items").select(itemCols, { count: "exact" }).eq("enabled", true),
      ]);
      type Raw = { id: string; quantity: number; first_pulled_at: string | null; item: Row["item"] };
      const list = ((mine as unknown as Raw[]) ?? []).map((r) => ({
        userItemId: r.id,
        quantity: r.quantity,
        firstPulledAt: r.first_pulled_at,
        item: r.item,
      })) as Row[];
      setRows(list);
      const ownedIds = new Set(list.map((r) => r.item.id));
      const catalog = ((all as unknown as Row["item"][]) ?? []).map((it) => {
        const owned = list.find((r) => r.item.id === it.id);
        return owned ?? { userItemId: `locked-${it.id}`, quantity: 0, firstPulledAt: null, item: it };
      });
      // Owned first, then locked
      catalog.sort((a, b) => Number(!ownedIds.has(a.item.id)) - Number(!ownedIds.has(b.item.id)));
      setAllRows(catalog as Row[]);
      setTotalItems(count ?? 0);
    })();
  }, []);

  const source = view === "owned" ? rows : allRows;
  const fandoms = useMemo(() => Array.from(new Set(source.map((r) => r.item.fandom?.slug).filter(Boolean))) as string[], [source]);
  const cats = useMemo(() => Array.from(new Set(source.map((r) => r.item.category?.slug).filter(Boolean))) as string[], [source]);

  const filtered = useMemo(() => {
    let list = source.slice();
    if (q) list = list.filter((r) => r.item.name.toLowerCase().includes(q.toLowerCase()));
    if (rarity !== "all") list = list.filter((r) => r.item.rarity?.slug === rarity);
    if (fandom !== "all") list = list.filter((r) => r.item.fandom?.slug === fandom);
    if (category !== "all") list = list.filter((r) => r.item.category?.slug === category);
    if (sort === "power") list.sort((a, b) => b.item.power - a.item.power);
    if (sort === "name") list.sort((a, b) => a.item.name.localeCompare(b.item.name));
    if (sort === "rarity") {
      list.sort((a, b) => {
        const ao = (a.item.rarity as { order_index?: number } | null)?.order_index ?? 0;
        const bo = (b.item.rarity as { order_index?: number } | null)?.order_index ?? 0;
        return bo - ao;
      });
    }
    return list;
  }, [source, q, rarity, fandom, category, sort]);

  const totalPower = rows.reduce((s, r) => s + r.item.power * r.quantity, 0);
  const highest = rows.reduce((m: Row | null, r) => (r.item.power > (m?.item.power ?? 0) ? r : m), null);
  const rarest = rows.reduce((m: Row | null, r) => {
    const ro = (r.item.rarity as { order_index?: number } | null)?.order_index ?? 0;
    const mo = (m?.item.rarity as { order_index?: number } | null)?.order_index ?? 0;
    return ro > mo ? r : m;
  }, null);
  const completion = totalItems > 0 ? Math.round((rows.length / totalItems) * 100) : 0;

  return (
    <div className="space-y-4 pb-8">
      <section className="glass grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
        <Kpi label="Completion" value={`${completion}%`} sub={`${rows.length} / ${totalItems}`} />
        <Kpi label="Total power" value={totalPower.toLocaleString()} />
        <Kpi label="Highest item" value={highest?.item.name ?? "—"} sub={highest ? `⚡ ${highest.item.power}` : ""} />
        <Kpi label="Rarest" value={rarest?.item.rarity?.name ?? "—"} sub={rarest?.item.name ?? ""} />
      </section>

      <section className="glass flex flex-wrap items-center gap-2 p-3">
        <div className="flex rounded-md bg-black/30 p-0.5">
          <button
            type="button"
            onClick={() => setView("owned")}
            className={`px-3 py-1 text-xs rounded ${view === "owned" ? "bg-primary text-primary-foreground" : "opacity-70"}`}
          >
            Owned ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setView("all")}
            className={`px-3 py-1 text-xs rounded ${view === "all" ? "bg-primary text-primary-foreground" : "opacity-70"}`}
          >
            All ({totalItems})
          </button>
        </div>
        <input className="input-field !w-auto min-w-40 flex-1" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={rarity} onChange={setRarity} options={[{ v: "all", l: "All rarities" }, ...RARITY_ORDER.map((r) => ({ v: r, l: r }))]} />
        <Select value={fandom} onChange={setFandom} options={[{ v: "all", l: "All fandoms" }, ...fandoms.map((f) => ({ v: f, l: f }))]} />
        <Select value={category} onChange={setCategory} options={[{ v: "all", l: "All categories" }, ...cats.map((c) => ({ v: c, l: c }))]} />
        <Select value={sort} onChange={(v) => setSort(v as typeof sort)} options={[{ v: "power", l: "Sort: Power" }, { v: "rarity", l: "Sort: Rarity" }, { v: "name", l: "Sort: Name" }]} />
      </section>

      {filtered.length === 0 ? (
        <div className="glass p-8 text-center opacity-70">No items match. Try pulling more!</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((r, i) => {
            const locked = r.quantity === 0;
            return (
              <ItemCard
                key={r.userItemId}
                name={r.item.name}
                description={r.item.description}
                imageUrl={r.item.image_url}
                power={r.item.power}
                rarityName={r.item.rarity?.name}
                raritySlug={r.item.rarity?.slug}
                fandomName={r.item.fandom?.name}
                categoryName={r.item.category?.name}
                quantity={r.quantity}
                locked={locked}
                size="sm"
                onClick={() => (locked ? null : setOpenIndex(i))}
              />
            );
          })}
        </div>
      )}

      {openIndex !== null && filtered[openIndex] && filtered[openIndex].quantity > 0 && (() => {
        const owned = filtered.filter((r) => r.quantity > 0);
        const targetId = filtered[openIndex].userItemId;
        const idx = Math.max(0, owned.findIndex((r) => r.userItemId === targetId));
        return (
          <CardDetailModal
            cards={owned}
            index={idx}
            onIndex={(n) => {
              const target = owned[n];
              if (!target) return;
              const newIdx = filtered.findIndex((r) => r.userItemId === target.userItemId);
              if (newIdx >= 0) setOpenIndex(newIdx);
            }}
            onClose={() => setOpenIndex(null)}
          />
        );
      })()}
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest opacity-70">{label}</div>
      <div className="truncate text-xl font-bold">{value}</div>
      {sub && <div className="truncate text-[11px] opacity-60">{sub}</div>}
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input-field !w-auto">
      {options.map((o) => (
        <option key={o.v} value={o.v}>{o.l}</option>
      ))}
    </select>
  );
}
