import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/db";
import { usernameToEmail } from "@/lib/game";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · Fandom Arena" },
      { name: "description", content: "Create your Fandom Arena account with a username. No email required." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.navigate({ to: "/home", replace: true });
    });
  }, [router]);


  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const clean = username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(clean)) throw new Error("Username: 3–20 chars, a–z, 0–9, _");
      if (password.length < 6) throw new Error("Password must be at least 6 characters");
      const email = usernameToEmail(clean);

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          // fall back — sign in
          const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
          if (e2) throw e2;
        }
        const uid = (await supabase.auth.getUser()).data.user?.id;
        if (uid) {
          await supabase.from("profiles").upsert({ id: uid, username: clean }, { onConflict: "id" });
          await supabase.from("user_roles").insert({ user_id: uid, role: "user" }).then(() => {});
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.navigate({ to: "/home", replace: true });
    } catch (e: unknown) {
      const m = e instanceof Error ? e.message : "Something went wrong";
      setErr(m.includes("already registered") ? "Username already taken" : m);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="particles" aria-hidden />
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-10">
        <h1 className="mb-1 text-3xl font-black tracking-tight">
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Fandom Arena</span>
        </h1>
        <p className="mb-6 text-sm opacity-70">Username + password. No email needed.</p>

        <form onSubmit={submit} className="glass w-full space-y-3 p-5">
          <div className="flex gap-2 rounded-md bg-black/20 p-1 text-sm">
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-md py-1.5 transition ${mode === "signup" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`flex-1 rounded-md py-1.5 transition ${mode === "signin" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Sign in
            </button>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider opacity-70">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="rahul_99"
              autoComplete="username"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider opacity-70">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="input-field"
            />
          </div>
          {err && <div className="rounded-md bg-destructive/20 px-3 py-2 text-xs text-destructive-foreground">{err}</div>}


          <button disabled={busy} className="btn-primary w-full">
            {busy ? "Working…" : mode === "signup" ? "Create & Play" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
