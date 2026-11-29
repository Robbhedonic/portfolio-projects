import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useSite, type SiteSettings } from "@/lib/site-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Roberto Carcamo" },
      { name: "description", content: "Owner dashboard for the site appearance." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Dashboard" },
      { property: "og:description", content: "Owner dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function Dashboard() {
  const { t } = useI18n();
  const { user, settings, saveSettings } = useSite();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const homeRef = useRef<HTMLInputElement>(null);
  const aboutRef = useRef<HTMLInputElement>(null);

  useEffect(() => setForm(settings), [settings]);

  async function upload(file: File, key: "homeImageUrl" | "aboutImageUrl") {
    setErr("");
    if (!user) return;
    if (!ALLOWED.includes(file.type)) {
      setErr(t("auth.uploadError"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr("File too large (max 5MB)");
      return;
    }
    setUploading(key);
    const ext = file.type.split("/")[1] ?? "img";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("site-images")
      .upload(path, file, { contentType: file.type });
    if (error) {
      setErr(t("auth.uploadError"));
      setUploading(null);
      return;
    }
    const { data } = await supabase.storage
      .from("site-images")
      .createSignedUrl(path, 60 * 60 * 24 * 365);
    setUploading(null);
    if (data?.signedUrl) setForm((f) => ({ ...f, [key]: data.signedUrl }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      await saveSettings(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setErr("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  const color = (
    key: "navbarColor" | "footerColor" | "backgroundColor",
    label: string,
    ph: string,
  ) => (
    <div>
      <label htmlFor={key} className="mb-1 block text-xs text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={form[key] || ph}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="h-9 w-12 shrink-0 cursor-pointer rounded border"
        />
        <Input
          id={key}
          placeholder={ph}
          value={form[key] ?? ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setForm({ ...form, [key]: null })}
        >
          {t("auth.useDefault")}
        </Button>
      </div>
    </div>
  );

  const image = (
    key: "homeImageUrl" | "aboutImageUrl",
    label: string,
    ref: React.RefObject<HTMLInputElement | null>,
  ) => (
    <div>
      <label htmlFor={key} className="mb-1 block text-xs text-muted-foreground">
        {label}
      </label>
      <Input
        id={key}
        placeholder={t("auth.pasteUrlOrUpload")}
        value={form[key] ?? ""}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mb-2"
      />
      <input
        ref={ref}
        type="file"
        accept={ALLOWED.join(",")}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f, key);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading === key}
        onClick={() => ref.current?.click()}
      >
        {uploading === key ? t("auth.uploading") : t("auth.uploadFromComputer")}
      </Button>
    </div>
  );

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-4 text-3xl font-bold">{t("auth.dashboard")}</h1>
      <div className="mb-6 rounded-xl bg-primary/10 p-4">
        <p>
          {t("auth.welcome")}, <strong>{user?.email}</strong>.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{t("auth.dashboardHint")}</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-xl bg-primary/10 p-4">
        <h2 className="text-lg font-bold">{t("auth.appearance")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {color("navbarColor", t("auth.navbarColor"), "#3f51b5")}
          {color("footerColor", t("auth.footerColor"), "#3f51b5")}
          {color("backgroundColor", t("auth.backgroundColor"), "#ffffff")}
        </div>
        {image("homeImageUrl", t("auth.homeImageUrl"), homeRef)}
        {image("aboutImageUrl", t("auth.aboutImageUrl"), aboutRef)}
        {err && (
          <p role="alert" className="text-sm text-destructive">
            {err}
          </p>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {t("auth.saveSettings")}
          </Button>
          {saved && (
            <span role="status" className="text-sm text-green-600">
              {t("auth.settingsSaved")}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
