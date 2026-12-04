import { useEffect, useState } from "react";
import { Github, Instagram, Linkedin } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSite } from "@/lib/site-context";
import { img, social } from "@/lib/assets";
import { supabase } from "@/integrations/supabase/client";

export function Footer() {
  const { t } = useI18n();
  const { settings } = useSite();
  const [visitCount, setVisitCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const counted = sessionStorage.getItem("portfolio_visit_counted") === "1";
        const response = counted
          ? await supabase
              .from("portfolio_stats")
              .select("visit_count")
              .eq("id", "portfolio")
              .maybeSingle()
          : await supabase.rpc("increment_portfolio_visits");

        if (!active) return;

        if (counted) {
          const { data } = response as { data: { visit_count: number } | null };
          if (typeof data?.visit_count === "number") setVisitCount(data.visit_count);
        } else {
          const { data } = response as { data: number | null };
          if (typeof data === "number") {
            sessionStorage.setItem("portfolio_visit_counted", "1");
            setVisitCount(data);
          }
        }
      } catch {
        // Keep the footer visible when Supabase is not configured yet.
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <footer
      className="mt-8 rounded-t-xl bg-brand py-8 text-center text-white"
      style={settings.footerColor ? { background: settings.footerColor } : undefined}
    >
      <img
        src={img.logo}
        alt="logo"
        loading="lazy"
        className="mx-auto mb-2 size-20 rounded-full object-cover"
      />
      <div className="text-lg font-bold">{t("footer.company")}</div>
      <div className="text-sm opacity-90">{t("footer.role")}</div>
      <div className="my-4 flex justify-center gap-4">
        <a
          href={social.linkedin}
          target="_blank"
          rel="noopener"
          aria-label="LinkedIn"
          className="rounded-full p-2 hover:bg-white/15"
        >
          <Linkedin />
        </a>
        <a
          href={social.github}
          target="_blank"
          rel="noopener"
          aria-label="GitHub"
          className="rounded-full p-2 hover:bg-white/15"
        >
          <Github />
        </a>
        <a
          href={social.instagram}
          target="_blank"
          rel="noopener"
          aria-label="Instagram"
          className="rounded-full p-2 hover:bg-white/15"
        >
          <Instagram />
        </a>
      </div>
      <div className="text-xs">
        &copy; {new Date().getFullYear()} R.C.C. — {t("footer.rights")}
      </div>
      {visitCount !== null && (
        <div className="mt-1 text-xs opacity-80">
          {t("footer.visits", { count: visitCount.toLocaleString() })}
        </div>
      )}
    </footer>
  );
}
