import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_SETTINGS,
  SiteContext,
  type SiteContextValue,
  type SiteSettings,
} from "@/lib/site-context";

function clean(v: string | null | undefined, max: number) {
  const s = (v ?? "").trim();
  return s ? s.slice(0, max) : null;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(localStorage.getItem("app-theme") !== "light");

    const configured = Boolean(
      import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
    );
    if (!configured) return;

    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED")
        setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    if (!user) {
      setSettings(DEFAULT_SETTINGS);
      return;
    }
    void supabase
      .from("site_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setSettings({
          navbarColor: data.navbar_color,
          footerColor: data.footer_color,
          backgroundColor: data.background_color,
          homeImageUrl: data.home_image_url,
          aboutImageUrl: data.about_image_url,
        });
      });
  }, [user]);

  const saveSettings = useCallback(
    async (nextSettings: SiteSettings) => {
      if (!user) return;
      const row = {
        user_id: user.id,
        navbar_color: clean(nextSettings.navbarColor, 50),
        footer_color: clean(nextSettings.footerColor, 50),
        background_color: clean(nextSettings.backgroundColor, 50),
        home_image_url: clean(nextSettings.homeImageUrl, 2048),
        about_image_url: clean(nextSettings.aboutImageUrl, 2048),
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from("site_settings").upsert(row);
      if (error) throw new Error("Failed to save settings");
      setSettings({
        navbarColor: row.navbar_color,
        footerColor: row.footer_color,
        backgroundColor: row.background_color,
        homeImageUrl: row.home_image_url,
        aboutImageUrl: row.about_image_url,
      });
    },
    [user],
  );

  const toggleTheme = () =>
    setIsDark((dark) => {
      localStorage.setItem("app-theme", dark ? "light" : "dark");
      return !dark;
    });

  const value: SiteContextValue = {
    user,
    settings,
    saveSettings,
    isDark,
    toggleTheme,
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
