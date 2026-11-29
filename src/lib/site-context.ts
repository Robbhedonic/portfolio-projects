import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export type SiteSettings = {
  navbarColor: string | null;
  footerColor: string | null;
  backgroundColor: string | null;
  homeImageUrl: string | null;
  aboutImageUrl: string | null;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  navbarColor: null,
  footerColor: null,
  backgroundColor: null,
  homeImageUrl: null,
  aboutImageUrl: null,
};

export type SiteContextValue = {
  user: User | null;
  settings: SiteSettings;
  saveSettings: (settings: SiteSettings) => Promise<void>;
  isDark: boolean;
  toggleTheme: () => void;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error("useSite outside provider");
  return context;
}
