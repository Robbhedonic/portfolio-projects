import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Briefcase,
  Code2,
  Home,
  Image,
  Laptop,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n, LANGUAGES } from "@/lib/i18n";
import { useSite } from "@/lib/site-context";
import { img } from "@/lib/assets";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const SECTIONS = ["home", "about", "skills", "services", "portfolio", "contact"];
const LINKS = [
  { id: "home", label: "nav.home", icon: Home, hash: "home" },
  { id: "about", label: "nav.about", icon: User, hash: "about" },
  { id: "skills", label: "nav.skills", icon: Code2, hash: "skills" },
  { id: "services", label: "nav.services", icon: Briefcase, hash: "services" },
  { id: "portfolio", label: "nav.portfolio", icon: Image, hash: "portfolio" },
  { id: "projects", label: "nav.projects", icon: Laptop },
  { id: "contact", label: "nav.contact", icon: Mail, hash: "contact" },
] as const;

export function NavBar() {
  const { t, locale, setLocale } = useI18n();
  const { user, settings, isDark, toggleTheme } = useSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [visible, setVisible] = useState<string>("home");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    const ratios = new Map<string, number>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target.id, e.intersectionRatio);
        let best = "home";
        let max = 0;
        ratios.forEach((r, id) => {
          if (r > max) {
            max = r;
            best = id;
          }
        });
        setVisible(best);
      },
      { rootMargin: "-10% 0px -50% 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    );
    const timer = setTimeout(
      () =>
        SECTIONS.forEach((id) => {
          const el = document.getElementById(id);
          if (el) obs.observe(el);
        }),
      100,
    );
    return () => {
      clearTimeout(timer);
      obs.disconnect();
    };
  }, [pathname]);

  const isActive = (l: (typeof LINKS)[number]) =>
    l.id === "projects" ? pathname === "/projects" : pathname === "/" && visible === l.id;

  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/", replace: true });
  }

  const linkCls = (active: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white",
      active && "bg-white/20 text-white",
    );

  const items = (mobile: boolean) => (
    <>
      {LINKS.map((l) => {
        const Icon = l.icon;
        const cls = cn(linkCls(isActive(l)), mobile && "w-full");
        return l.id === "projects" ? (
          <Link key={l.id} to="/projects" className={cls} onClick={() => setOpen(false)}>
            <Icon className="size-4" />
            {t(l.label)}
          </Link>
        ) : (
          <Link key={l.id} to="/" hash={l.hash} className={cls} onClick={() => setOpen(false)}>
            <Icon className="size-4" />
            {t(l.label)}
          </Link>
        );
      })}
      {user ? (
        <>
          <Link
            to="/dashboard"
            className={cn(linkCls(pathname === "/dashboard"), mobile && "w-full")}
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard className="size-4" />
            {t("nav.dashboard")}
          </Link>
          <button
            type="button"
            className={cn(linkCls(false), mobile && "w-full")}
            onClick={() => {
              setOpen(false);
              void logout();
            }}
          >
            <LogOut className="size-4" />
            {t("nav.logout")}
          </button>
        </>
      ) : (
        <Link
          to="/login"
          className={cn(linkCls(pathname === "/login"), mobile && "w-full")}
          onClick={() => setOpen(false)}
        >
          <LogIn className="size-4" />
          {t("nav.login")}
        </Link>
      )}
    </>
  );

  const bg = settings.navbarColor ? { background: settings.navbarColor } : undefined;

  return (
    <header className="sticky top-3 z-40 px-3">
      <div
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-full bg-brand px-3 text-white shadow-glow"
        style={bg}
      >
        <Link to="/" className="shrink-0">
          <img
            src={img.logo}
            alt="Logo"
            width={50}
            height={50}
            className="size-11 rounded-full object-cover ring-2 ring-white/40"
          />
        </Link>
        <nav className="hidden flex-nowrap items-center xl:flex">{items(false)}</nav>
        <div className="flex shrink-0 items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="rounded-full p-2 hover:bg-white/15"
              title={t("nav.language")}
              aria-label={t("nav.language")}
            >
              <Languages className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-h-80 overflow-y-auto">
              {LANGUAGES.map((l) => (
                <DropdownMenuItem
                  key={l.code}
                  onClick={() => setLocale(l.code)}
                  className={cn(locale === l.code && "bg-accent font-semibold")}
                >
                  {l.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full p-2 hover:bg-white/15"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="rounded-full p-2 hover:bg-white/15 xl:hidden"
              aria-label="Menu"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="border-0 bg-brand text-white" style={bg}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1">{items(true)}</nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
