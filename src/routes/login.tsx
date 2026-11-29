import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useSite } from "@/lib/site-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Owner login — Roberto Carcamo" },
      { name: "description", content: "Sign-in for the site owner." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Owner login — Roberto Carcamo" },
      { property: "og:description", content: "Sign-in for the site owner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

type Mode = "login" | "setup" | "forgot";

function LoginPage() {
  const { t } = useI18n();
  const { user } = useSite();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) void navigate({ to: "/dashboard", replace: true });
  }, [user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim() || (mode !== "forgot" && !password)) {
      setError(t("auth.fieldRequired"));
      return;
    }
    if (mode === "setup" && password.length < 6) {
      setError(t("auth.passwordMin"));
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else if (mode === "setup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (error)
          throw new Error("Owner account already exists. Use Login or reset your password.");
        setInfo("Check your email and click the link to confirm your account, then log in.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setInfo(
          "If that email belongs to the owner, a link to choose a new password is on its way.",
        );
      }
    } catch (err) {
      setError(err instanceof Error && mode !== "login" ? err.message : t("auth.loginFailed"));
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === "login"
      ? t("auth.login")
      : mode === "setup"
        ? "Set up owner account"
        : "Reset password";
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl bg-card p-6 shadow-lg">
        <h1 className="mb-1 text-2xl font-bold">{title}</h1>
        <p className="mb-5 text-sm text-muted-foreground">{t("auth.ownerOnly")}</p>
        <form onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              {t("auth.email")}
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {mode !== "forgot" && (
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium">
                {t("auth.password")}
              </label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "setup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="text-sm text-primary">
              {info}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            {mode === "login"
              ? t("auth.login")
              : mode === "setup"
                ? "Create owner account"
                : "Send reset link"}
          </Button>
        </form>
        <div className="mt-4 flex flex-col gap-1 text-sm">
          {mode !== "login" && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setMode("login")}
            >
              {t("auth.hasAccount")}
            </button>
          )}
          {mode !== "forgot" && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setMode("forgot")}
            >
              Forgot password?
            </button>
          )}
          {mode !== "setup" && (
            <button
              type="button"
              className="text-muted-foreground hover:underline"
              onClick={() => setMode("setup")}
            >
              First time here? Set up the owner account
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
