import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Award,
  Trophy,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MessageSquare,
  Palette,
  Pause,
  Play,
  Code2,
  Send,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSite } from "@/lib/site-context";
import { img, projects as allProjects, social } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { LIMITS, validateContact, type ContactField } from "@/lib/contact-validation";

function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-12 text-center">
      {subtitle && (
        <span className="mb-3 inline-block rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          {subtitle}
        </span>
      )}
      <h2 className="text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return r;
}

export function HomeSection() {
  const { t } = useI18n();
  const { settings } = useSite();
  const city = "https://robbhedonic.github.io/city-Illustration/";
  return (
    <section id="home" className="mx-auto max-w-6xl px-4 py-16">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="text-center md:text-left">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium backdrop-blur">
            <span className="size-2 animate-pulse rounded-full bg-green-500" />
            {t("home.badge")}
          </span>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{t("home.title")}</h1>
          <p className="mt-3 bg-brand bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-5xl">
            {t("home.subtitle")}
          </p>
          <p className="mx-auto mt-6 max-w-md text-muted-foreground md:mx-0">{t("home.intro")}</p>
          <Button asChild size="lg" className="mt-8 rounded-full shadow-glow">
            <Link to="/" hash="contact">
              {t("home.contactMe")}
              <Mail />
            </Link>
          </Button>
        </div>
        <div className="flex justify-center">
          <img
            src={settings.homeImageUrl || img.portrait}
            alt="Profile"
            fetchPriority="high"
            className="aspect-square w-full max-w-[400px] rounded-[2.5rem] object-cover shadow-glow ring-8 ring-card/60"
          />
        </div>
      </div>
      <div className="mt-10 flex justify-center gap-2">
        {[
          { u: social.linkedin, I: Linkedin, n: "LinkedIn" },
          { u: social.instagram, I: Instagram, n: "Instagram" },
          { u: social.github, I: Github, n: "GitHub" },
        ].map(({ u, I, n }) => (
          <a
            key={n}
            href={u}
            target="_blank"
            rel="noopener"
            aria-label={n}
            className="rounded-full p-3 hover:bg-accent"
          >
            <I className="size-6" />
          </a>
        ))}
      </div>
      <div className="mx-auto mt-16 flex max-w-[1200px] flex-col items-center rounded-3xl border bg-card/80 p-4 shadow-xl backdrop-blur">
        <h3 className="mb-3 text-lg font-medium">{t("home.cityIllustration")}</h3>
        <iframe
          src={city}
          title="City Illustration"
          loading="lazy"
          className="h-[70vh] min-h-[500px] w-full rounded-xl border-0"
        />
        <Button asChild variant="link" size="sm" className="mt-2">
          <a href={city} target="_blank" rel="noopener">
            {t("home.openInNewTab")}
            <ExternalLink />
          </a>
        </Button>
      </div>
    </section>
  );
}

export function AboutSection() {
  const { t } = useI18n();
  const { settings } = useSite();
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-16">
      <div className="grid items-center gap-8 md:grid-cols-[1fr_2fr]">
        <img
          src={settings.aboutImageUrl || img.jungle}
          alt="About image"
          loading="lazy"
          className="mx-auto w-full max-w-[400px] rounded-3xl object-cover shadow-xl"
        />
        <div className="text-center">
          <h2 className="text-4xl font-bold">{t("about.title")}</h2>
          <p className="mt-3 mb-6">{t("about.fullProfile")}</p>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {[
              ["3+", "about.yearsStudies"],
              ["40+", "about.completedProjects"],
              ["40+", "about.skillsCount"],
            ].map(([n, k]) => (
              <div key={k} className="rounded-2xl border bg-card/70 p-4 backdrop-blur">
                <div className="bg-brand bg-clip-text text-3xl font-bold text-transparent">{n}</div>
                <div className="text-xs text-muted-foreground">{t(k!)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const SKILL_GROUPS = [
  [
    "Frontend",
    "React, Vue.js, Next.js, TypeScript, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Vuetify, Responsive Design, Accessibility (WCAG)",
  ],
  [
    "Backend",
    "Node.js, Express.js, C#, ASP.NET Core, .NET, Java, Spring Boot, Python, Flask, REST APIs, JWT Authentication",
  ],
  [
    "Cloud & DevOps",
    "AWS (EC2, S3, EKS, IAM), Docker, Kubernetes, Terraform (IaC), CI/CD, GitHub Actions, Linux, Microservices",
  ],
  ["Databases", "PostgreSQL, SQL, MongoDB, Supabase"],
  ["AI & Tools", "LLM Integration, AI Agents, Git, GitHub, Figma, Jira, Agile / Scrum"],
  [
    "Business & Finance",
    "Financial Analysis, Feasibility Studies, Risk Analysis, Budgeting, Business Strategy",
  ],
] as const;

const SKILLS = [
  ["React", 80],
  ["Vue.js", 90],
  ["TypeScript", 80],
  ["Next.js", 70],
  ["Node.js", 80],
  ["Express.js", 80],
  ["C# / .NET", 70],
  ["Java / Spring", 65],
  ["Python / Flask", 70],
  ["PostgreSQL", 80],
  ["MongoDB", 70],
  ["Docker", 80],
  ["Kubernetes", 70],
  ["AWS", 70],
  ["Terraform", 70],
  ["CI/CD", 75],
  ["Tailwind", 85],
  ["Figma", 70],
] as const;

function Donut({ level, name }: { level: number; name: string }) {
  const r = 42,
    c = 2 * Math.PI * r;
  return (
    <div className="relative size-[110px]">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="13" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="13"
          className="stroke-primary"
          strokeDasharray={`${(level / 100) * c} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center px-3 text-center text-[11px] font-semibold leading-tight">
        {name}
      </span>
    </div>
  );
}

function PauseButton({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? "Play animation" : "Pause animation"}
      className="mx-auto mt-3 flex items-center gap-1 rounded-full border px-3 py-1 text-xs text-muted-foreground hover:bg-accent"
    >
      {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
      {paused ? "Play" : "Pause"}
    </button>
  );
}

export function SkillsSection() {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const stop = paused || reduced;
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-12">
      <Heading title={t("skills.title")} />
      <div className="overflow-hidden">
        <div
          className={cn(
            "flex w-max gap-8",
            !stop && "animate-marquee-left hover:[animation-play-state:paused]",
          )}
        >
          {[...SKILLS, ...SKILLS].map(([n, l], i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-2"
              aria-hidden={i >= SKILLS.length}
            >
              <Donut level={l} name={n} />
              <p className="text-sm font-medium">
                {n} — {l}%
              </p>
            </div>
          ))}
        </div>
      </div>
      <PauseButton paused={stop} onToggle={() => setPaused((p) => !p)} />
      <dl className="mx-auto mt-10 grid max-w-5xl gap-3 sm:grid-cols-2">
        {SKILL_GROUPS.map(([g, list]) => (
          <div key={g} className="rounded-2xl border bg-card/70 p-4 backdrop-blur">
            <dt className="mb-1 text-sm font-bold text-primary">{g}</dt>
            <dd className="text-sm text-muted-foreground">{list}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const EDUCATION = [
  ["Cloud Development", "NBI/Handelsakademin · 65 YH credits", "April 2026 - December 2026"],
  ["Back-end Development", "Sundsgårdens folkhögskola · 99 YH credits", "January 2026 - May 2026"],
  ["Frontend Development", "Nackademin · 400 YH credits", "September 2023 - May 2025"],
  ["Swedish Language", "Sweden - Komvux Jensen, ABF-Skolan", "2022 - 2024"],
  ["English Language", "Sweden - Komvux-Jensen", "2021 - 2022"],
  [
    "BSc Business Administration — Finance & Economics",
    "Technological College of Chile, INACAP",
    "March 2013 - December 2016",
  ],
];
const CERTS = [
  ["AWS Technical Essentials", "AWS Training & Certification", "2026"],
  ["Kubernetes & AWS (EKS)", "Deployments, Services, Ingress, Load Balancer", "2026"],
  ["Terraform Infrastructure as Code", "Reproducible cloud infrastructure", "2026"],
  ["ASP.NET Core & C#", "Web APIs with .NET", "2026"],
  ["TypeScript Course", "Online Course", "January 2025 - April 2025"],
];
const HACKATHONS = [
  [
    "Vultr Agent Runtime Hackathon",
    "Stockholm · AI agents running real tasks in isolated cloud sandboxes (Docker, LLMs)",
    "2026",
  ],
  [
    "AI Health Hackathon",
    "Stockholm · Sting, Square One, KI Innovations — AI healthcare prototype",
    "2026",
  ],
  [
    "Leyr & our platform Buildathon – Build Your EHR",
    "Stockholm · AI-assisted Electronic Health Record prototype",
    "2026",
  ],
  [
    "Thesis: Strategic Store Expansion in a Chilean Free Trade Zone",
    "INACAP · Long-term economic & financial feasibility (NPV, IRR, cash flow), legal framework, operating regulations, permits and attracting international products under the free-zone model",
    "2016",
  ],
];
const WORK = [
  [
    "Freelance Full-Stack & Cloud Developer",
    "Independent · React, TypeScript, Node.js, C#/.NET, REST APIs, Docker, AWS, CI/CD",
    "March 2026 - Present",
  ],
  [
    "Junior Frontend Developer",
    "Sweden - Onify · Vue.js, Vuetify, TypeScript, REST API integration, Figma, Agile/Scrum",
    "2024 - 2025",
  ],
  ["Multitask Restaurant Worker", "Sweden - Hawaii Poke", "2022 - 2026"],
  ["Food Runner", "Sweden - BallBreaker", "2021 - 2022"],
  [
    "Sales & Risk Executive",
    "Chile - Caja Los Andes · Credit risk analysis, financial products, client advisory",
    "2018 - 2019",
  ],
  ["Store Manager", "Chile - El Dolar · P&L, budgeting, inventory, team leadership", "2017 - 2018"],
  ["Personal Operator and Supervisor", "Chile - Lider Walmart", "2012 - 2016"],
];
const TABS = { education: EDUCATION, certifications: CERTS, hackathons: HACKATHONS, work: WORK };
type Tab = keyof typeof TABS;

export function QualificationSection() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("education");
  const list = TABS[tab];
  return (
    <section id="qualification" className="mx-auto max-w-6xl px-4 py-16">
      <Heading title={t("qualification.title")} subtitle={t("qualification.subtitle")} />
      <div className="mx-auto mb-8 flex w-fit flex-wrap justify-center gap-1 rounded-full border bg-card/70 p-1 backdrop-blur">
        {(
          [
            ["education", GraduationCap],
            ["certifications", Award],
            ["hackathons", Trophy],
            ["work", Briefcase],
          ] as const
        ).map(([k, Icon]) => (
          <Button
            key={k}
            size="sm"
            className="rounded-full"
            variant={tab === k ? "default" : "ghost"}
            onClick={() => setTab(k)}
          >
            <Icon />
            {t(`qualification.${k}`)}
          </Button>
        ))}
      </div>
      <div className="relative mx-auto max-w-[900px] before:absolute before:inset-y-0 before:left-5 before:w-1 before:rounded-full before:bg-primary/85 md:before:left-1/2 md:before:-translate-x-1/2">
        {list.map(([title, sub, date], i) => {
          const card = (
            <div className="rounded-2xl border bg-card/70 px-4 py-3 backdrop-blur">
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mb-1 text-sm">{sub}</p>
              <div
                className={cn(
                  "flex items-center gap-1 text-xs text-muted-foreground",
                  i % 2 === 0 && "md:justify-end",
                )}
              >
                <Calendar className="size-4" />
                {date}
              </div>
            </div>
          );
          return (
            <div
              key={title}
              className="my-7 grid grid-cols-[40px_minmax(0,1fr)] gap-4 md:grid-cols-[1fr_56px_1fr]"
            >
              <div className="hidden md:block md:text-right">{i % 2 === 0 && card}</div>
              <div className="flex justify-center pt-2">
                <span className="size-4 rounded-full bg-primary ring-4 ring-background" />
              </div>
              <div className="md:hidden">{card}</div>
              <div className="hidden md:block">{i % 2 === 1 && card}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const SERVICES = [
  { key: "fullstack", icon: Code2 },
  { key: "business", icon: Briefcase },
  { key: "design", icon: Palette },
];

export function ServicesSection() {
  const { t } = useI18n();
  const [sel, setSel] = useState<string | null>(null);
  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-16">
      <Heading title={t("services.title")} subtitle={t("services.subtitle")} />
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {SERVICES.map(({ key, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setSel(key)}
            className="flex h-full flex-col items-center rounded-3xl border bg-card/70 p-8 text-center backdrop-blur transition hover:-translate-y-1 hover:shadow-glow"
          >
            <span className="mb-4 flex size-[72px] items-center justify-center rounded-full bg-primary/10">
              <Icon className="size-10 text-primary" />
            </span>
            <h3 className="mb-3 text-lg font-bold">{t(`services.${key}.title`)}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t(`services.${key}.summary`)}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
              {t("services.seeMore")}
              <ArrowRight className="size-4" />
            </span>
          </button>
        ))}
      </div>
      <Dialog open={sel !== null} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent>
          <DialogTitle>{sel ? t(`services.${sel}.title`) : ""}</DialogTitle>
          <ul className="space-y-2">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                {t(`services.${sel}.details.${i}`)}
              </li>
            ))}
          </ul>
          <div className="flex justify-end">
            <Button variant="ghost" onClick={() => setSel(null)}>
              {t("services.close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function PortfolioSection() {
  const { t } = useI18n();
  const projects = allProjects.filter((p) => p.image);
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const stop = paused || reduced;
  return (
    <section id="portfolio" className="mx-auto max-w-6xl px-4 py-16">
      <Heading title={t("portfolio.title")} subtitle={t("portfolio.subtitle")} />
      <div className="overflow-hidden py-2">
        <div
          className={cn(
            "flex w-max gap-5",
            !stop && "animate-marquee-right hover:[animation-play-state:paused]",
          )}
        >
          {[...projects, ...projects].map((p, i) => (
            <article
              key={i}
              aria-hidden={i >= projects.length}
              className="relative h-[260px] w-[88vw] shrink-0 overflow-hidden rounded-3xl bg-cover bg-center shadow-2xl sm:h-[300px] sm:w-[420px] md:h-[350px] md:w-[500px]"
              style={{ backgroundImage: `url(${p.image})` }}
            >
              <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="mb-2 text-xl font-bold">{t(`portfolio.${p.key}.title`)}</h3>
                <p className="text-sm">{t(`portfolio.${p.key}.description`)}</p>
                <Button asChild className="mt-4 rounded-full">
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener"
                    tabIndex={i >= projects.length ? -1 : 0}
                  >
                    {t("portfolio.viewProject")}
                    <ExternalLink />
                  </a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
      <PauseButton paused={stop} onToggle={() => setPaused((p) => !p)} />
    </section>
  );
}

const TESTIMONIALS = [
  { image: img.robert, link: "https://onify.co" },
  { image: img.barbara },
  { image: img.camila },
  { image: img.gabriel },
];

export function TestimonialSection() {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [typed, setTyped] = useState(false);
  const stop = paused || reduced;
  const text = t(`testimonial.items.${i}.text`);
  const [n, setN] = useState(0);
  useEffect(() => {
    setTyped(false);
    if (reduced) {
      setN(text.length);
      setTyped(true);
      return;
    }
    setN(0);
    let k = 0;
    const id = setInterval(() => {
      k += 1;
      setN(k);
      if (k >= text.length) {
        clearInterval(id);
        setTyped(true);
      }
    }, 22);
    return () => clearInterval(id);
  }, [text, reduced]);
  useEffect(() => {
    if (stop || !typed) return;
    const id = setTimeout(() => setI((x) => (x + 1) % TESTIMONIALS.length), 3500);
    return () => clearTimeout(id);
  }, [stop, typed]);
  const cur = TESTIMONIALS[i]!;
  const go = (d: number) => setI((x) => (x + d + TESTIMONIALS.length) % TESTIMONIALS.length);
  return (
    <section id="testimonial" className="mx-auto max-w-6xl px-4 py-16">
      <Heading title={t("testimonial.title")} subtitle={t("testimonial.subtitle")} />
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => go(-1)}
          className="shrink-0 rounded-full p-2 hover:bg-accent"
        >
          <ChevronLeft />
        </button>
        <div
          className="mx-auto grid min-h-[260px] w-full max-w-[800px] items-center gap-4 rounded-3xl border bg-card/70 p-6 backdrop-blur md:grid-cols-[1fr_2fr]"
          aria-live="polite"
        >
          <img
            src={cur.image}
            alt=""
            loading="lazy"
            className="mx-auto size-20 rounded-full object-cover md:size-[100px]"
          />
          <div className="min-w-0">
            <div className="text-lg font-bold">{t(`testimonial.items.${i}.name`)}</div>
            <div className="mb-2 text-sm">
              {cur.link ? (
                <a
                  href={cur.link}
                  target="_blank"
                  rel="noopener"
                  className="text-primary hover:underline"
                >
                  {t(`testimonial.items.${i}.role`)}
                </a>
              ) : (
                t(`testimonial.items.${i}.role`)
              )}
            </div>
            <div className="mb-2 flex">
              {[0, 1, 2, 3, 4].map((n) => (
                <Star key={n} className="size-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="grid text-sm">
              <span className="invisible col-start-1 row-start-1" aria-hidden>
                {text}
              </span>
              <span className="col-start-1 row-start-1" aria-hidden>
                {text.slice(0, n)}
                {!typed && (
                  <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-primary" />
                )}
              </span>
              <span className="sr-only">{text}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Next"
          onClick={() => go(1)}
          className="shrink-0 rounded-full p-2 hover:bg-accent"
        >
          <ChevronRight />
        </button>
      </div>
      <PauseButton paused={stop} onToggle={() => setPaused((p) => !p)} />
    </section>
  );
}

export function ProjectCta() {
  const { t } = useI18n();
  return (
    <section
      id="project"
      className="mx-4 rounded-[2rem] bg-brand px-4 py-16 text-white shadow-glow"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
        <div className="text-center">
          <h2 className="text-3xl font-bold">{t("projectSection.title")}</h2>
          <p className="mt-2 mb-6">{t("projectSection.subtitle")}</p>
          <Button
            asChild
            variant="outline"
            className="border-white bg-transparent text-white hover:bg-white/15 hover:text-white"
          >
            <Link to="/" hash="contact">
              {t("projectSection.contactMe")}
              <MessageSquare />
            </Link>
          </Button>
        </div>
        <img
          src={img.hidden}
          alt="Project"
          loading="lazy"
          className="mx-auto w-full max-w-[300px]"
        />
      </div>
    </section>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMSPREE_ID = import.meta.env["VITE_FORMSPREE_ID"] as string | undefined;

export function ContactSection() {
  const { t } = useI18n();
  const empty = { name: "", email: "", subject: "", message: "" };
  const [form, setForm] = useState<Record<ContactField, string>>(empty);
  const [hp, setHp] = useState("");
  const [errs, setErrs] = useState<Partial<Record<ContactField, string>>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  const finish = () => {
    setDone(true);
    setTimeout(() => {
      setDone(false);
      setForm(empty);
      setHp("");
    }, 4000);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFailed(false);
    const v = validateContact(form, t);
    setErrs(v);
    if (Object.keys(v).length) return;
    if (hp.trim()) {
      finish();
      return;
    }
    if (!FORMSPREE_ID) {
      finish();
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });
      if (!res.ok) throw new Error("Formspree error");
      finish();
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  const field = (k: ContactField, label: string, multi = false) => (
    <div>
      <label htmlFor={`c-${k}`} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {multi ? (
        <Textarea
          id={`c-${k}`}
          rows={4}
          maxLength={LIMITS[k]}
          value={form[k]}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        />
      ) : (
        <Input
          id={`c-${k}`}
          type={k === "email" ? "email" : "text"}
          maxLength={LIMITS[k]}
          value={form[k]}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        />
      )}
      <div className="mt-1 flex justify-between text-xs">
        <span className="text-destructive">{errs[k]}</span>
        {k !== "email" && (
          <span className="text-muted-foreground">
            {form[k].length}/{LIMITS[k]}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-16">
      <Heading title={t("contact.title")} subtitle={t("contact.subtitle")} />
      <form
        onSubmit={submit}
        noValidate
        className="mx-auto max-w-xl space-y-3 rounded-3xl border bg-card/70 p-6 backdrop-blur"
      >
        <input
          type="text"
          name="website"
          value={hp}
          onChange={(e) => setHp(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        {field("name", t("contact.name"))}
        {field("email", t("contact.email"))}
        {field("subject", t("contact.subject"))}
        {field("message", t("contact.message"), true)}
        <Button type="submit" className="w-full rounded-full" disabled={sending}>
          {t("contact.sendMessage")}
          <Send />
        </Button>
        {done && (
          <p
            role="status"
            className="rounded-md border-l-4 border-green-600 bg-green-600/10 p-3 text-center text-sm"
          >
            {t("contact.thankYou")}
          </p>
        )}
        {failed && (
          <p
            role="alert"
            className="rounded-md border-l-4 border-destructive bg-destructive/10 p-3 text-center text-sm"
          >
            {t("contact.sendError")}
          </p>
        )}
      </form>
    </section>
  );
}
