import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { projects } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — Roberto Carcamo" },
      { name: "description", content: "Featured projects and recent work by Roberto Carcamo, with the technologies used." },
      { property: "og:title", content: "Projects — Roberto Carcamo" },
      { property: "og:description", content: "Featured projects and recent work by Roberto Carcamo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { t } = useI18n();
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold md:text-4xl">{t("projectsPage.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("projectsPage.subtitle")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {projects.map((p, i) => (
          <article key={p.key} className="flex flex-col overflow-hidden rounded-3xl border bg-card/70 backdrop-blur transition hover:-translate-y-1 hover:shadow-glow">
            <div className={cn("relative h-[200px] bg-cover bg-center", !p.image && "bg-brand")} style={p.image ? { backgroundImage: `url(${p.image})` } : undefined}>
              {p.image && <img src={p.image} alt="" loading={i < 3 ? "eager" : "lazy"} className="sr-only" />}
              <div className="absolute inset-0 bg-linear-to-b from-black/10 to-black/50" />
              <h2 className="absolute bottom-3 left-4 text-xl font-semibold text-white">{t(`portfolio.${p.key}.title`)}</h2>
            </div>
            <div className="flex-1 p-4">
              <p className="mb-3">{t(`portfolio.${p.key}.description`)}</p>
              <p className="mb-2 text-xs text-muted-foreground">{t("projectsPage.technologies")}</p>
              <div className="flex flex-wrap gap-1">
                {p.tech.map((x) => <span key={x} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{x}</span>)}
              </div>
            </div>
            <div className="p-2"><Button asChild variant="ghost" className="text-primary"><a href={p.link} target="_blank" rel="noopener">{t("projectsPage.viewProject")}<ExternalLink /></a></Button></div>
          </article>
        ))}
      </div>
    </section>
  );
}
