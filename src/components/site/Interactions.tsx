import { useEffect, useState } from "react";

/** Site-wide interactive layer: scroll progress, cursor spotlight, section reveal and card tilt. */
export function Interactions() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? window.scrollY / h : 0);
    };
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
      if (reduce || e.pointerType !== "mouse") return;
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "main section [class*='bg-card']:not(section)",
      );
      document.querySelectorAll<HTMLElement>("[data-tilting]").forEach((el) => {
        if (el !== card) {
          el.style.transform = "";
          el.removeAttribute("data-tilting");
        }
      });
      if (!card || card.offsetHeight > 500) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      card.setAttribute("data-tilting", "");
      card.style.transition = "transform .15s ease-out";
      card.style.transform = `perspective(800px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-2px)`;
    };
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("revealed");
        }),
      { threshold: 0.04, rootMargin: "0px 0px 10% 0px" },
    );
    const watch = () => {
      document.querySelectorAll<HTMLElement>("main section").forEach((section) => {
        if (!section.classList.contains("reveal")) {
          section.classList.add("reveal");
          io.observe(section);
        }
        if (section.getBoundingClientRect().top < window.innerHeight * 1.1) {
          section.classList.add("revealed");
        }
      });
    };
    if (!reduce) watch();
    const mo = reduce ? null : new MutationObserver(watch);
    mo?.observe(document.body, { childList: true, subtree: true });
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      mo?.disconnect();
    };
  }, []);
  return (
    <>
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-brand"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div aria-hidden className="cursor-spotlight pointer-events-none fixed inset-0 z-0" />
    </>
  );
}
