import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/db";
import { AppNav } from "@/components/AppNav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: Layout,
});

function Layout() {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin");
      setIsAdmin((data ?? []).length > 0);
    })();
  }, []);
  return (
    <div className="relative min-h-screen pb-24">
      <div className="particles" aria-hidden />
      <AppNav isAdmin={isAdmin} />
      <main className="mx-auto w-[min(1100px,96%)] pt-4">
        <Outlet />
      </main>
    </div>
  );
}
