import { useEffect, useRef, useState } from "react";
import { Cloud, Code2, LineChart, Server } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const AXES = [
  { key: "frontend", v: 0.9 },
  { key: "backend", v: 0.75 },
  { key: "cloud", v: 0.75 },
  { key: "devops", v: 0.65 },
  { key: "ai", v: 0.6 },
  { key: "finance", v: 0.85 },
];
// skill profile per era (order = AXES)
const STEPS = [
  { year: "2013", key: "finance", I: LineChart, p: [0.05, 0.05, 0.05, 0.05, 0.05, 0.85] },
  { year: "2023", key: "frontend", I: Code2, p: [0.75, 0.25, 0.1, 0.15, 0.2, 0.85] },
  { year: "2026", key: "backend", I: Server, p: [0.85, 0.7, 0.35, 0.4, 0.4, 0.85] },
  { year: "2026+", key: "cloud", I: Cloud, p: [0.9, 0.75, 0.75, 0.65, 0.6, 0.85] },
];

export function JourneySection() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(3);
  const [axis, setAxis] = useState<number | null>(null);
  const [vals, setVals] = useState(AXES.map(() => 0.05));
  const cur = useRef(vals);
  useEffect(() => {
    const target = on ? STEPS[step]!.p : AXES.map(() => 0.05);
    const from = cur.current; const t0 = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      const next = from.map((f, i) => f + (target[i]! - f) * e);
      cur.current = next; setVals(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, step]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setOn(true), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const c = 160, r = 120, n = AXES.length;
  const pt = (i: number, s: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * s, c + Math.sin(a) * r * s] as const;
  };
  const poly = vals.map((v, i) => pt(i, v).join(",")).join(" ");
  return (
    <section id="journey" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-10 text-center">
        <span className="mb-3 inline-block rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">{t("journey.subtitle")}</span>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{t("journey.title")}</h2>
      </div>
      <div ref={ref} className="grid items-center gap-10 rounded-3xl border bg-card/70 p-6 shadow-glow backdrop-blur md:grid-cols-2 md:p-10">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 320 320" className="w-full max-w-[360px]" role="img" aria-label={t("journey.chartLabel")}>
            <defs>
              <linearGradient id="dna" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.75" />
                <stop offset="100%" stopColor="oklch(0.65 0.2 230)" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75, 1].map((s) => (
              <polygon key={s} points={AXES.map((_, i) => pt(i, s).join(",")).join(" ")} fill="none" stroke="currentColor" className="text-border" />
            ))}
            {AXES.map((x, i) => {
              const [lx, ly] = pt(i, 1.18);
              const [ex, ey] = pt(i, 1);
              return (
                <g key={x.key}>
                  <line x1={c} y1={c} x2={ex} y2={ey} stroke="currentColor" className="text-border" />
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-[11px] font-medium">{t(`journey.axes.${x.key}`)}</text>
                </g>
              );
            })}
            <polygon points={poly} fill="url(#dna)" stroke="var(--primary)" strokeWidth="2" />
            {AXES.map((x, i) => {
              const [px, py] = pt(i, vals[i]!);
              return (
                <g key={x.key} className="cursor-pointer" onMouseEnter={() => setAxis(i)} onMouseLeave={() => setAxis(null)} onClick={() => setAxis(i)}>
                  <circle cx={px} cy={py} r="14" fill="transparent" />
                  <circle cx={px} cy={py} r={axis === i ? 7 : 4} fill="var(--primary)" className="transition-[r]" />
                </g>
              );
            })}
          </svg>
          <p className="mt-2 h-5 text-sm font-medium" aria-live="polite">
            {axis !== null ? `${t(`journey.axes.${AXES[axis]!.key}`)} · ${Math.round(vals[axis]! * 100)}%` : <span className="text-xs font-normal text-muted-foreground">{t("journey.hint")}</span>}
          </p>
        </div>
        <ol className="relative space-y-6 border-l-2 border-primary/30 pl-6">
          {STEPS.map(({ year, key, I }, i) => (
            <li key={key} className="relative transition-all duration-700" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateX(16px)", transitionDelay: `${i * 200}ms` }}>
              <span className="absolute -left-[2.35rem] top-3 grid size-8 place-items-center rounded-full bg-brand text-primary-foreground shadow-glow"><I className="size-4" /></span>
              <button type="button" onClick={() => setStep(i)} aria-pressed={step === i} className={`w-full rounded-2xl p-3 text-left transition-colors hover:bg-accent ${step === i ? "bg-accent ring-2 ring-primary/40" : ""}`}>
                <span className="text-xs font-semibold text-primary">{year}</span>
                <h3 className="font-semibold">{t(`journey.steps.${key}.title`)}</h3>
                <p className="text-sm text-muted-foreground">{t(`journey.steps.${key}.text`)}</p>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
