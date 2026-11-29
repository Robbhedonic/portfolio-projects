import { useEffect, useRef } from "react";

/** Floating geometric "volt" entity with slowly changing wireframe solids. */
export function VoltOrb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const drawingContext = ctx;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = 180;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = S * dpr;
    cv.height = S * dpr;
    drawingContext.scale(dpr, dpr);

    const solids = [
      {
        V: [
          [-1, -1, -1],
          [1, -1, -1],
          [1, 1, -1],
          [-1, 1, -1],
          [-1, -1, 1],
          [1, -1, 1],
          [1, 1, 1],
          [-1, 1, 1],
        ],
        E: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
          [4, 5],
          [5, 6],
          [6, 7],
          [7, 4],
          [0, 4],
          [1, 5],
          [2, 6],
          [3, 7],
        ],
      },
      {
        V: [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ],
        E: [
          [0, 2],
          [0, 3],
          [0, 4],
          [0, 5],
          [1, 2],
          [1, 3],
          [1, 4],
          [1, 5],
          [2, 4],
          [4, 3],
          [3, 5],
          [5, 2],
        ],
      },
      {
        V: [
          [1, 1, 1],
          [-1, -1, 1],
          [-1, 1, -1],
          [1, -1, -1],
        ],
        E: [
          [0, 1],
          [0, 2],
          [0, 3],
          [1, 2],
          [1, 3],
          [2, 3],
        ],
      },
      (() => {
        const g = (1 + Math.sqrt(5)) / 2;
        const V = [
          [-1, g, 0],
          [1, g, 0],
          [-1, -g, 0],
          [1, -g, 0],
          [0, -1, g],
          [0, 1, g],
          [0, -1, -g],
          [0, 1, -g],
          [g, 0, -1],
          [g, 0, 1],
          [-g, 0, -1],
          [-g, 0, 1],
        ] as number[][];
        const E: [number, number][] = [];
        for (let i = 0; i < 12; i++) {
          for (let j = i + 1; j < 12; j++) {
            const d = Math.hypot(
              V[i]![0]! - V[j]![0]!,
              V[i]![1]! - V[j]![1]!,
              V[i]![2]! - V[j]![2]!,
            );
            if (Math.abs(d - 2) < 0.01) E.push([i, j]);
          }
        }
        return { V, E };
      })(),
    ];

    let x = window.innerWidth - 240;
    let y = window.innerHeight * 0.35;
    let raf = 0;
    let lastTime = performance.now();
    let flightTime = 0;

    const primary =
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() ||
      "oklch(0.6 0.2 260)";

    function project(solid: (typeof solids)[number], alpha: number, scale: number) {
      const ca = Math.cos(flightTime * 0.7);
      const sa = Math.sin(flightTime * 0.7);
      const cb = Math.cos(flightTime * 0.49);
      const sb = Math.sin(flightTime * 0.49);

      const P = solid.V.map(([a, b, c]) => {
        const x1 = a! * ca - c! * sa;
        const z1 = a! * sa + c! * ca;
        const y1 = b! * cb - z1 * sb;
        const z2 = b! * sb + z1 * cb;
        const k = (2.6 / (4 - z2 * 0.5)) * 34 * scale;
        return [S / 2 + x1 * k, S / 2 + y1 * k, z2] as const;
      });

      drawingContext.lineCap = "round";
      for (const edge of solid.E) {
        const i = edge[0]!;
        const j = edge[1]!;
        const a = P[i];
        const b = P[j];
        if (!a || !b) continue;
        const depth = (a[2] + b[2] + 4) / 8;
        drawingContext.strokeStyle = primary;
        drawingContext.globalAlpha = (0.25 + depth * 0.75) * alpha;
        drawingContext.lineWidth = 1 + depth * 1.5;
        drawingContext.shadowColor = "oklch(0.8 0.18 220)";
        drawingContext.shadowBlur = 12;
        drawingContext.beginPath();
        drawingContext.moveTo(a[0], a[1]);
        drawingContext.lineTo(b[0], b[1]);
        drawingContext.stroke();
      }

      for (const p of P) {
        drawingContext.fillStyle = "oklch(0.95 0.08 210)";
        drawingContext.globalAlpha = alpha;
        drawingContext.beginPath();
        drawingContext.arc(p[0], p[1], 2, 0, Math.PI * 2);
        drawingContext.fill();
      }
    }

    const draw = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reduce) flightTime += delta;

      const centerX = window.innerWidth * 0.72;
      const centerY = window.innerHeight * 0.42;
      const radiusX = Math.min(window.innerWidth * 0.28, 380);
      const radiusY = Math.min(window.innerHeight * 0.32, 260);
      const freeX = centerX + Math.cos(flightTime * 0.12) * radiusX;
      const freeY = centerY + Math.sin(flightTime * 0.09) * radiusY;

      x += (freeX - S * 0.5 - x) * 0.018;
      y += (freeY - S * 0.5 - y) * 0.018;
      cv.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      drawingContext.clearRect(0, 0, S, S);

      const cycle = 10;
      const hold = 6;
      const phase = flightTime % cycle;
      const solidIndex = Math.floor(flightTime / cycle) % solids.length;
      const nextIndex = (solidIndex + 1) % solids.length;
      const currentSolid = solids[solidIndex];
      const nextSolid = solids[nextIndex];

      let collapse = 1;
      let expansion = 0;

      if (phase < hold) {
        collapse = 1;
        expansion = 0;
      } else {
        const raw = Math.min(1, (phase - hold) / 4);
        if (raw < 0.5) {
          const contraction = raw * 2;
          collapse = 1 - contraction * contraction * (3 - 2 * contraction);
        } else {
          const growth = (raw - 0.5) * 2;
          collapse = 0;
          expansion = growth * growth * (3 - 2 * growth);
        }
      }

      if (collapse > 0.01 && currentSolid) project(currentSolid, 1, collapse);
      if (expansion > 0.01 && nextSolid) project(nextSolid, expansion, expansion);

      drawingContext.globalAlpha = 1;
      drawingContext.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[2] hidden size-[180px] opacity-80 md:block"
    />
  );
}
