import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/db";
import { ImageUploader } from "@/components/ImageUploader";


type Ref = { id: string; name: string; slug?: string };
type ItemRow = {
  id: string; name: string; description: string | null; image_url: string | null;
  power: number; enabled: boolean;
  fandom_id: string | null; category_id: string | null; rarity_id: string | null;
};

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin · Fandom Arena" }] }),
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" });
    const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
    if (!role) throw redirect({ to: "/home" });
  },
  component: AdminPage,
});

type TabKey = "items" | "fandoms" | "categories" | "rarities" | "users" | "danger";

function AdminPage() {
  const [tab, setTab] = useState<TabKey>("items");
  const [editForm, setEditForm] = useState<Partial<ItemRow> | null>(null);

  const editItem = (item: ItemRow) => {
    setEditForm(item);
    setTab("items");
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="glass flex flex-wrap gap-1 p-1 text-sm">
        {(["items", "fandoms", "categories", "rarities", "users", "danger"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 capitalize transition ${tab === t ? "bg-primary text-primary-foreground" : "hover:bg-white/5"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "items" && <ItemsAdmin initialForm={editForm} onConsumeInitial={() => setEditForm(null)} />}
      {tab === "fandoms" && <NameAdmin table="fandoms" onEditItem={editItem} />}
      {tab === "categories" && <NameAdmin table="categories" onEditItem={editItem} />}
      {tab === "rarities" && <RaritiesAdmin />}
      {tab === "users" && <UsersAdmin />}
      {tab === "danger" && <DangerAdmin />}
    </div>
  );
}

function ItemsAdmin({ initialForm, onConsumeInitial }: { initialForm: Partial<ItemRow> | null; onConsumeInitial: () => void }) {
  const [items, setItems] = useState<ItemRow[]>([]);
  const [fandoms, setFandoms] = useState<Ref[]>([]);
  const [cats, setCats] = useState<Ref[]>([]);
  const [rars, setRars] = useState<Ref[]>([]);
  const [form, setForm] = useState<Partial<ItemRow>>({ enabled: true, power: 1000 });

  const load = useCallback(async () => {
    const [i, f, c, r] = await Promise.all([
      supabase.from("items").select("*").order("power", { ascending: false }).limit(500),
      supabase.from("fandoms").select("id,name"),
      supabase.from("categories").select("id,name"),
      supabase.from("rarities").select("id,name"),
    ]);
    setItems((i.data as ItemRow[]) ?? []);
    setFandoms((f.data as Ref[]) ?? []);
    setCats((c.data as Ref[]) ?? []);
    setRars((r.data as Ref[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (initialForm) {
      setForm(initialForm);
      onConsumeInitial();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [initialForm, onConsumeInitial]);

  async function save() {
    if (!form.name || !form.rarity_id || !form.fandom_id) return alert("Name, fandom and rarity required");
    const payload = {
      name: form.name!,
      description: form.description ?? null,
      image_url: form.image_url ?? null,
      power: form.power ?? 100,
      enabled: form.enabled ?? true,
      fandom_id: form.fandom_id,
      category_id: form.category_id ?? null,
      rarity_id: form.rarity_id,
    };
    if (form.id) {
      await supabase.from("items").update(payload).eq("id", form.id);
    } else {
      await supabase.from("items").insert(payload);
    }
    setForm({ enabled: true, power: 1000 });
    load();
  }
  async function del(id: string) {
    if (!confirm("Delete this item?")) return;
    await supabase.from("items").delete().eq("id", id);
    load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[380px,1fr]">
      <div className="glass space-y-2 p-4">
        <h3 className="font-semibold">{form.id ? "Edit item" : "New item"}</h3>
        <input className="input-field" placeholder="Name" value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea className="input-field" rows={2} placeholder="Description" value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <ImageUploader value={form.image_url ?? null} onChange={(v) => setForm({ ...form, image_url: v })} />

        <input type="number" className="input-field" placeholder="Power" value={form.power ?? 0} onChange={(e) => setForm({ ...form, power: Number(e.target.value) })} />
        <select className="input-field" value={form.fandom_id ?? ""} onChange={(e) => setForm({ ...form, fandom_id: e.target.value })}>
          <option value="">Fandom…</option>
          {fandoms.map((f) => (<option key={f.id} value={f.id}>{f.name}</option>))}
        </select>
        <select className="input-field" value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
          <option value="">Category…</option>
          {cats.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
        <select className="input-field" value={form.rarity_id ?? ""} onChange={(e) => setForm({ ...form, rarity_id: e.target.value })}>
          <option value="">Rarity…</option>
          {rars.map((r) => (<option key={r.id} value={r.id}>{r.name}</option>))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Enabled
        </label>
        <div className="flex gap-2">
          <button className="btn-primary flex-1" onClick={save}>{form.id ? "Save" : "Create"}</button>
          {form.id && <button className="btn-ghost" onClick={() => setForm({ enabled: true, power: 1000 })}>Cancel</button>}
        </div>
      </div>
      <div className="glass max-h-[75vh] overflow-auto p-3">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-background/80 text-xs uppercase opacity-70">
            <tr><th className="p-2 text-left">Name</th><th>Power</th><th>Enabled</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-t border-white/5">
                <td className="p-2">{i.name}</td>
                <td className="text-center">{i.power}</td>
                <td className="text-center">{i.enabled ? "✓" : "—"}</td>
                <td className="text-right">
                  <button className="btn-ghost !py-1 !px-2 mr-1" onClick={() => setForm(i)}>Edit</button>
                  <button className="btn-ghost !py-1 !px-2" onClick={() => del(i.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NameAdmin({ table, onEditItem }: { table: "fandoms" | "categories"; onEditItem: (item: ItemRow) => void }) {
  const [rows, setRows] = useState<Ref[]>([]);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [name, setName] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    const [n, i] = await Promise.all([
      supabase.from(table).select("id,name,slug").order("name"),
      supabase.from("items").select("*").order("power", { ascending: false }),
    ]);
    setRows((n.data as Ref[]) ?? []);
    setItems((i.data as ItemRow[]) ?? []);
  }, [table]);
  useEffect(() => { load(); }, [load]);

  const keyCol = table === "fandoms" ? "fandom_id" : "category_id";

  async function add() {
    if (!name) return;
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    await supabase.from(table).insert({ name, slug });
    setName(""); load();
  }
  async function del(id: string) {
    if (!confirm("Delete? Items linked to it will lose this association.")) return;
    await supabase.from(table).delete().eq("id", id);
    load();
  }
  async function toggleEnabled(item: ItemRow) {
    await supabase.from("items").update({ enabled: !item.enabled }).eq("id", item.id);
    load();
  }
  async function delItem(id: string) {
    if (!confirm("Delete this item?")) return;
    await supabase.from("items").delete().eq("id", id);
    load();
  }

  const unassigned = items.filter((it) => !it[keyCol as "fandom_id" | "category_id"]);

  return (
    <div className="glass p-4">
      <div className="mb-3 flex gap-2">
        <input className="input-field" placeholder={`New ${table.slice(0, -1)}`} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary" onClick={add}>Add</button>
      </div>
      <ul className="space-y-2 text-sm">
        {rows.map((r) => {
          const groupItems = items.filter((it) => it[keyCol as "fandom_id" | "category_id"] === r.id);
          const isOpen = !!expanded[r.id];
          return (
            <li key={r.id} className="rounded-md border border-white/5">
              <div className="flex items-center justify-between px-2 py-1.5 hover:bg-white/5">
                <button
                  className="flex flex-1 items-center gap-2 text-left"
                  onClick={() => setExpanded((s) => ({ ...s, [r.id]: !s[r.id] }))}
                >
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <span className="font-medium">{r.name}</span>
                  <span className="text-xs opacity-60">({groupItems.length})</span>
                </button>
                <button className="btn-ghost !py-1 !px-2" onClick={() => del(r.id)}>Delete</button>
              </div>
              {isOpen && (
                <div className="border-t border-white/5 px-2 py-2">
                  {groupItems.length === 0 ? (
                    <p className="px-2 py-1 text-xs opacity-60">No items yet.</p>
                  ) : (
                    <ul className="space-y-1">
                      {groupItems.map((it) => (
                        <li key={it.id} className="flex items-center justify-between rounded px-2 py-1 hover:bg-white/5">
                          <div className="min-w-0 flex-1">
                            <div className="truncate">{it.name}</div>
                            <div className="text-[11px] opacity-60">⚡ {it.power.toLocaleString()} · {it.enabled ? "Enabled" : "Disabled"}</div>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button className="btn-ghost !py-1 !px-2" onClick={() => toggleEnabled(it)}>{it.enabled ? "Disable" : "Enable"}</button>
                            <button className="btn-ghost !py-1 !px-2" onClick={() => onEditItem(it)}>Edit</button>
                            <button className="btn-ghost !py-1 !px-2" onClick={() => delItem(it.id)}>×</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
        {unassigned.length > 0 && (
          <li className="rounded-md border border-dashed border-white/10">
            <div className="flex items-center justify-between px-2 py-1.5">
              <button
                className="flex flex-1 items-center gap-2 text-left"
                onClick={() => setExpanded((s) => ({ ...s, __unassigned: !s.__unassigned }))}
              >
                {expanded.__unassigned ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className="font-medium opacity-80">Unassigned</span>
                <span className="text-xs opacity-60">({unassigned.length})</span>
              </button>
            </div>
            {expanded.__unassigned && (
              <ul className="space-y-1 border-t border-white/5 px-2 py-2">
                {unassigned.map((it) => (
                  <li key={it.id} className="flex items-center justify-between rounded px-2 py-1 hover:bg-white/5">
                    <div className="min-w-0 flex-1 truncate">{it.name}</div>
                    <button className="btn-ghost !py-1 !px-2" onClick={() => onEditItem(it)}>Edit</button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}

function RaritiesAdmin() {
  const [rows, setRows] = useState<{ id: string; name: string; drop_rate: number; glow_color: string; order_index: number }[]>([]);
  const load = async () => {
    const { data } = await supabase.from("rarities").select("id,name,drop_rate,glow_color,order_index").order("order_index");
    setRows((data as typeof rows) ?? []);
  };
  useEffect(() => { load(); }, []);
  async function save(r: typeof rows[number]) {
    await supabase.from("rarities").update({ drop_rate: r.drop_rate, glow_color: r.glow_color }).eq("id", r.id);
    load();
  }
  return (
    <div className="glass p-4">
      <p className="mb-3 text-xs opacity-70">Drop rates are relative weights. Total is normalized when pulling.</p>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-md p-2 hover:bg-white/5">
            <span className="w-24 font-semibold">{r.name}</span>
            <label className="text-xs opacity-70">Rate</label>
            <input type="number" step="0.1" className="input-field !w-24" value={r.drop_rate} onChange={(e) => setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, drop_rate: Number(e.target.value) } : x)))} />
            <label className="text-xs opacity-70">Glow</label>
            <input className="input-field !w-32" value={r.glow_color} onChange={(e) => setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, glow_color: e.target.value } : x)))} />
            <button className="btn-primary" onClick={() => save(r)}>Save</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UsersAdmin() {
  const [rows, setRows] = useState<{ id: string; username: string; battles_won: number; battles_lost: number }[]>([]);
  useEffect(() => {
    supabase.from("profiles").select("id,username,battles_won,battles_lost").order("username").then(({ data }) => setRows((data as typeof rows) ?? []));
  }, []);
  return (
    <div className="glass p-4">
      <ul className="space-y-1 text-sm">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-white/5">
            <span>@{r.username}</span>
            <span className="opacity-70 text-xs">W {r.battles_won} · L {r.battles_lost}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DangerAdmin() {
  async function resetPulls() {
    if (!confirm("Reset today's daily pulls for everyone?")) return;
    const { error } = await supabase.rpc("admin_reset_daily_pulls");
    alert(error ? error.message : "Reset done.");
  }
  return (
    <div className="glass space-y-3 p-4">
      <h3 className="font-semibold">Danger zone</h3>
      <button className="btn-primary" onClick={resetPulls}>Reset today's daily pulls</button>
      <p className="text-xs opacity-70">Rankings recompute automatically since daily score is based on today's pulls.</p>
    </div>
  );
}
