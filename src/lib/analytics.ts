// Optional page-view analytics (Umami and/or GA4), configured with public IDs.
declare global {
  interface Window {
    umami?: { track: (path?: string) => void };
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}
const UMAMI_ID = import.meta.env["VITE_UMAMI_WEBSITE_ID"] as string | undefined;
const UMAMI_SRC = (import.meta.env["VITE_UMAMI_SRC"] as string | undefined) || "https://analytics.umami.is/script.js";
const GA_ID = import.meta.env["VITE_GA_MEASUREMENT_ID"] as string | undefined;

let started = false;
export function initAnalytics() {
  if (started || (!UMAMI_ID && !GA_ID)) return;
  started = true;
  if (UMAMI_ID) {
    const s = document.createElement("script");
    s.async = true; s.defer = true; s.src = UMAMI_SRC; s.setAttribute("data-website-id", UMAMI_ID);
    document.head.appendChild(s);
  }
  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer?.push(arguments); };
    window.gtag("js", new Date());
    const s = document.createElement("script");
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    window.gtag("config", GA_ID, { send_page_view: false, anonymize_ip: true });
  }
}
export function trackPage(path: string) {
  if (UMAMI_ID && typeof window.umami?.track === "function") window.umami.track(path);
  if (GA_ID && typeof window.gtag === "function") window.gtag("event", "page_view", { page_path: path, page_title: document.title });
}
