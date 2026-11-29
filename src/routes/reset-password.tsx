import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Roberto Carcamo" },
      { name: "description", content: "Choose a new password for the owner account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Choose a new password" },
      { property: "og:description", content: "Choose a new password for the owner account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) { setError("At least 6 characters"); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setError("This link has expired. Request a new one from the login page."); return; }
    void navigate({ to: "/dashboard", replace: true });
  }
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className="space-y-3 rounded-xl bg-card p-6 shadow-lg">
        <h1 className="text-2xl font-bold">Choose a new password</h1>
        <label htmlFor="np" className="block text-sm font-medium">New password</label>
        <Input id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>Save password</Button>
      </form>
    </section>
  );
}
