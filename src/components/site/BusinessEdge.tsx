import { BarChart3, Brain, Calculator, Globe2, Scale, Ship, ShieldAlert, Target } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ITEMS = [
  { key: "risk", I: ShieldAlert },
  { key: "costs", I: Calculator },
  { key: "law", I: Scale },
  { key: "trade", I: Ship },
  { key: "global", I: Globe2 },
  { key: "analysis", I: BarChart3 },
  { key: "evaluation", I: Target },
  { key: "decision", I: Brain },
];

export function BusinessEdgeSection() {
  const { t } = useI18n();
  return (
    <section id="business" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-10 text-center">
        <span className="mb-3 inline-block rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">{t("business.subtitle")}</span>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{t("business.title")}</h2>
        <p className="mx-auto mt-4 max-w-3xl text-muted-foreground">{t("business.intro")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map(({ key, I }) => (
          <div key={key} className="group rounded-2xl border bg-card/70 p-5 backdrop-blur transition-colors hover:border-primary/60">
            <span className="mb-3 grid size-10 place-items-center rounded-xl bg-brand text-primary-foreground shadow-glow"><I className="size-5" /></span>
            <h3 className="font-semibold">{t(`business.items.${key}.title`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t(`business.items.${key}.text`)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
