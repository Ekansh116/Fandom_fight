import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/lib/db";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fandom Arena — Pull, Collect, Battle across your favorite universes" },
      {
        name: "description",
        content:
          "Collect gadgets, superpowers, weapons and characters from Naruto, One Piece, Marvel and more. Free daily pulls, live leaderboards, and PvP battles.",
      },
      { property: "og:title", content: "Fandom Arena — Pull, Collect, Battle across your favorite universes" },
      { property: "og:description", content: "Collect gadgets, superpowers, weapons and characters from Naruto, One Piece, Marvel and more. Free daily pulls, live leaderboards, and PvP battles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/home" });
  },
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen">
      <div className="particles" aria-hidden />
      <main className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-16 pb-24 text-center">
        <h1 className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
          Fandom Arena
        </h1>
        <p className="mt-4 max-w-xl text-lg opacity-80">
          Pull two free items every day. Build a collection across Naruto, Marvel, Pokemon, JJK, Solo Leveling and more —
          then battle other players for the top of the leaderboard.
        </p>
        <div className="mt-8 flex gap-3">
          <Link to="/auth" className="btn-primary">Enter the Arena</Link>
        </div>
        <div className="glass mt-16 grid w-full grid-cols-2 gap-4 p-6 sm:grid-cols-4">
          <Stat label="Fandoms" value="16+" />
          <Stat label="Rarities" value="5" />
          <Stat label="Free daily pulls" value="2" />
          <Stat label="Categories" value="9" />
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-3xl font-bold text-primary">{value}</div>
      <div className="text-xs uppercase tracking-widest opacity-70">{label}</div>
    </div>
  );
}
