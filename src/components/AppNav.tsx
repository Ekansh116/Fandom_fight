import { Link, useRouter } from "@tanstack/react-router";
import { Home, Package, Swords, User, Shield, LogOut, Trophy, Layers } from "lucide-react";
import { supabase } from "@/lib/db";
import { useEffect, useState } from "react";

export function AppNav({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: p } = await supabase.from("profiles").select("username").eq("id", data.user.id).maybeSingle();
      setUsername(p?.username ?? "");
    });
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  };

  const link = "flex flex-col items-center gap-1 text-xs opacity-80 hover:opacity-100 transition";
  return (
    <>
      <header className="glass sticky top-0 z-30 mx-auto mt-2 flex w-[min(1100px,96%)] items-center justify-between px-4 py-2">
        <Link to="/home" className="flex items-center gap-2 font-bold">
          <span className="text-primary text-lg">◆</span>
          <span className="tracking-tight">Fandom Arena</span>
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline opacity-70">@{username}</span>
          <button onClick={signOut} className="btn-ghost !px-2 !py-1" aria-label="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </header>
      <nav className="glass fixed bottom-2 left-1/2 z-30 flex w-[min(560px,96%)] -translate-x-1/2 items-center justify-around px-3 py-2">
        <Link to="/home" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <Home size={20} /> Home
        </Link>
        <Link to="/collection" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <Package size={20} /> Collection
        </Link>
        <Link to="/decks" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <Layers size={20} /> Decks
        </Link>
        <Link to="/battle" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <Swords size={20} /> Battle
        </Link>

        <Link to="/leaderboards" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <Trophy size={20} /> Leaderboards
        </Link>
        <Link to="/profile" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
          <User size={20} /> Profile
        </Link>
        {isAdmin && (
          <Link to="/admin" className={link} activeProps={{ className: link + " text-primary opacity-100" }}>
            <Shield size={20} /> Admin
          </Link>
        )}
      </nav>
    </>
  );
}
