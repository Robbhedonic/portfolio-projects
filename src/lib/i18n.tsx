import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import en from "@/locales/en.json";

type Messages = Record<string, unknown>;
const loaders = import.meta.glob<{ default: Messages }>("../locales/*.json");

export const LANGUAGES = [
  { code: "en", name: "English" }, { code: "es", name: "Español" }, { code: "sv", name: "Svenska" },
  { code: "zh", name: "中文" }, { code: "ar", name: "العربية" }, { code: "de", name: "Deutsch" },
  { code: "hi", name: "हिन्दी" }, { code: "pt", name: "Português" }, { code: "no", name: "Norsk" },
  { code: "da", name: "Dansk" }, { code: "fi", name: "Suomi" }, { code: "fr", name: "Français" },
  { code: "ti", name: "ትግርኛ" }, { code: "sw", name: "Kiswahili" }, { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" }, { code: "id", name: "Bahasa Indonesia" }, { code: "arn", name: "Mapudungun" },
  { code: "ru", name: "Русский" }, { code: "ur", name: "اردو" }, { code: "uk", name: "Українська" },
  { code: "bn", name: "বাংলা" },
] as const;
const RTL = new Set(["ar", "ur"]);
const KEY = "app-locale";

function lookup(msgs: Messages, key: string): string | undefined {
  let cur: unknown = msgs;
  for (const part of key.split(".")) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translate(msgs: Messages, key: string, params?: Record<string, string | number>) {
  let s = lookup(msgs, key) ?? lookup(en as Messages, key) ?? key;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v));
  return s;
}

type Ctx = { locale: string; setLocale: (l: string) => void; t: (k: string, p?: Record<string, string | number>) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState("en");
  const [msgs, setMsgs] = useState<Messages>(en as Messages);

  const setLocale = useCallback(async (l: string) => {
    const loader = loaders[`../locales/${l}.json`];
    if (!loader) return;
    const mod = await loader();
    setMsgs(mod.default);
    setLocaleState(l);
    localStorage.setItem(KEY, l);
    document.documentElement.lang = l;
    document.documentElement.dir = RTL.has(l) ? "rtl" : "ltr";
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved && saved !== "en") void setLocale(saved);
  }, [setLocale]);

  const t = useCallback((k: string, p?: Record<string, string | number>) => translate(msgs, k, p), [msgs]);
  return <I18nContext.Provider value={{ locale, setLocale: (l) => void setLocale(l), t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error("useI18n outside provider");
  return c;
}
