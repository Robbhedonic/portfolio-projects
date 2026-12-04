import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lock, ShieldCheck, ShieldX } from "lucide-react";
import { issueAccessChallenge, verifyAccessChallenge } from "@/lib/access-gate.functions";
import { useI18n } from "@/lib/i18n";

const TRUST_UNTIL_KEY = "human-gate-trust-until";
const FINGERPRINT_KEY = "human-gate-fingerprint";
const SHORT_LOCK_MS = 2 * 60 * 1000;
const LONG_LOCK_MS = 5 * 60 * 1000;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MAX_FAILS_BEFORE_LONG_LOCK = 3;
const MIN_HUMAN_SOLVE_MS = 1200;
const SERVER_CALL_TIMEOUT_MS = 2500;

const VISUAL_POOL = [
  { id: "alpha", symbol: "▲", color: "from-rose-500 to-orange-400" },
  { id: "beta", symbol: "●", color: "from-emerald-500 to-lime-400" },
  { id: "gamma", symbol: "◆", color: "from-sky-500 to-cyan-400" },
  { id: "delta", symbol: "■", color: "from-violet-500 to-fuchsia-400" },
  { id: "omega", symbol: "✦", color: "from-amber-500 to-yellow-300" },
] as const;
type VisualCard = (typeof VISUAL_POOL)[number];

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getOrCreateFingerprint() {
  const existing = sessionStorage.getItem(FINGERPRINT_KEY);
  if (existing && existing.length >= 12) return existing;
  const created = `${crypto.randomUUID()}::${navigator.userAgent.slice(0, 40)}`;
  sessionStorage.setItem(FINGERPRINT_KEY, created);
  return created;
}

function createLocalPuzzle() {
  const left = Math.floor(Math.random() * 18) + 2;
  const right = Math.floor(Math.random() * 8) + 2;
  if (Math.random() > 0.5) {
    return { prompt: `${left} + ${right}`, answer: left + right };
  }
  const product = left * right;
  return { prompt: `${product} / ${right}`, answer: left };
}

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildVisualChallenge() {
  const picked = shuffle(VISUAL_POOL).slice(0, 3);
  return {
    choices: shuffle(picked),
    targetOrder: shuffle(picked).map((c) => c.id),
  };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => resolve(null), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export function AccessGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const issueChallenge = useServerFn(issueAccessChallenge);
  const verifyChallenge = useServerFn(verifyAccessChallenge);

  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [challengePrompt, setChallengePrompt] = useState("");
  const [challengeAt, setChallengeAt] = useState(0);
  const [challengeExpiresAt, setChallengeExpiresAt] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [errorText, setErrorText] = useState("");
  const [fingerprint, setFingerprint] = useState("");
  const [localChallengeAnswer, setLocalChallengeAnswer] = useState<number | null>(null);
  const [localFails, setLocalFails] = useState(0);
  const [mathPassed, setMathPassed] = useState(false);
  const [visualChallenge, setVisualChallenge] = useState(() => buildVisualChallenge());
  const [imageProgress, setImageProgress] = useState<string[]>([]);

  const nowTick = useNowTick(lockUntil > Date.now() || challengeExpiresAt > Date.now());
  const remainingLock = Math.max(0, lockUntil - nowTick);
  const remainingChallenge = Math.max(0, challengeExpiresAt - nowTick);
  const locked = remainingLock > 0;
  const hasChallenge = challengeToken.length > 0 && challengePrompt.length > 0;

  const lockLabel = useMemo(() => {
    if (!locked) return "";
    return t("accessGate.locked", { time: formatCountdown(remainingLock) });
  }, [locked, remainingLock, t]);

  useEffect(() => {
    try {
      // Force challenge on each new page load.
      localStorage.removeItem(TRUST_UNTIL_KEY);
      localStorage.removeItem(FINGERPRINT_KEY);
      setFingerprint(getOrCreateFingerprint());
    } catch {
      setFingerprint(`mem-${Math.random().toString(36).slice(2, 14)}`);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const clearGateStorage = () => {
      try {
        localStorage.removeItem(TRUST_UNTIL_KEY);
        localStorage.removeItem(FINGERPRINT_KEY);
        sessionStorage.removeItem(FINGERPRINT_KEY);
      } catch {
        // Ignore storage access failures (private mode, browser policies).
      }
    };

    window.addEventListener("pagehide", clearGateStorage);
    window.addEventListener("beforeunload", clearGateStorage);

    return () => {
      window.removeEventListener("pagehide", clearGateStorage);
      window.removeEventListener("beforeunload", clearGateStorage);
    };
  }, []);

  useEffect(() => {
    if (loading || unlocked || !fingerprint) return;
    void refreshChallenge();
  }, [loading, unlocked, fingerprint]);

  async function refreshChallenge() {
    if (!fingerprint) return;
    setBusy(true);
    setErrorText("");
    setChallengeToken("");
    setChallengePrompt("");
    setLocalChallengeAnswer(null);
    setMathPassed(false);
    setImageProgress([]);
    setVisualChallenge(buildVisualChallenge());
    const res = await withTimeout(
      issueChallenge({ data: { fingerprint } }).catch(() => null),
      SERVER_CALL_TIMEOUT_MS,
    );
    setBusy(false);

    if (!res) {
      // Fallback challenge keeps the gate usable even if server functions are blocked.
      const local = createLocalPuzzle();
      setChallengeToken(`local:${crypto.randomUUID()}`);
      setChallengePrompt(local.prompt);
      setLocalChallengeAnswer(local.answer);
      setChallengeAt(Date.now());
      setChallengeExpiresAt(Date.now() + CHALLENGE_TTL_MS);
      setAnswer("");
      setHoneypot("");
      return;
    }

    if (!res.ok) {
      setLockUntil(res.lockUntil ?? 0);
      if ((res.lockUntil ?? 0) <= Date.now()) {
        setErrorText(t("accessGate.tryAgain"));
      }
      return;
    }

    setChallengeToken(res.token);
    setChallengePrompt(res.prompt);
    setLocalChallengeAnswer(null);
    setChallengeAt(Date.now());
    setChallengeExpiresAt(res.expiresAt);
    setAnswer("");
    setHoneypot("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || locked || !hasChallenge || !answer.trim() || !fingerprint) return;

    if (challengeToken.startsWith("local:")) {
      const elapsedMs = Date.now() - challengeAt;
      const parsed = Number.parseInt(answer.trim(), 10);

      if (honeypot.trim() !== "" || elapsedMs < MIN_HUMAN_SOLVE_MS) {
        const nextFails = localFails + 1;
        setLocalFails(nextFails);
        setLockUntil(Date.now() + (nextFails >= MAX_FAILS_BEFORE_LONG_LOCK ? LONG_LOCK_MS : SHORT_LOCK_MS));
        setErrorText(t("accessGate.tryAgain"));
        return;
      }

      if (localChallengeAnswer == null || !Number.isFinite(parsed) || parsed !== localChallengeAnswer) {
        const nextFails = localFails + 1;
        setLocalFails(nextFails);
        setLockUntil(Date.now() + (nextFails >= MAX_FAILS_BEFORE_LONG_LOCK ? LONG_LOCK_MS : SHORT_LOCK_MS));
        setErrorText(t("accessGate.tryAgain"));
        return;
      }

      setMathPassed(true);
      setErrorText("");
      return;
    }

    setBusy(true);
    setErrorText("");

    const res = await withTimeout(
      verifyChallenge({
        data: {
          token: challengeToken,
          answer: answer.trim(),
          elapsedMs: Date.now() - challengeAt,
          honeypot,
          fingerprint,
        },
      }).catch(() => null),
      SERVER_CALL_TIMEOUT_MS,
    );

    setBusy(false);

    if (!res) {
      setErrorText(t("accessGate.networkError"));
      return;
    }

    if (res.ok) {
      setMathPassed(true);
      setErrorText("");
      return;
    }

    setLockUntil(res.lockUntil ?? 0);
    setErrorText(t("accessGate.tryAgain"));
    if ((res.lockUntil ?? 0) <= Date.now()) {
      void refreshChallenge();
    }
  }

  useEffect(() => {
    if (!locked && !unlocked && challengeExpiresAt > 0 && challengeExpiresAt <= Date.now()) {
      void refreshChallenge();
    }
  }, [locked, unlocked, challengeExpiresAt]);

  function applyVisualFailure() {
    const nextFails = localFails + 1;
    setLocalFails(nextFails);
    setMathPassed(false);
    setImageProgress([]);
    setVisualChallenge(buildVisualChallenge());
    setLockUntil(Date.now() + (nextFails >= MAX_FAILS_BEFORE_LONG_LOCK ? LONG_LOCK_MS : SHORT_LOCK_MS));
    setErrorText(t("accessGate.tryAgain"));
  }

  function handleImagePick(id: string) {
    if (!mathPassed || locked || busy) return;

    const expected = visualChallenge.targetOrder[imageProgress.length];
    if (id !== expected) {
      applyVisualFailure();
      return;
    }

    const nextProgress = [...imageProgress, id];
    setImageProgress(nextProgress);
    if (nextProgress.length === visualChallenge.targetOrder.length) {
      setLocalFails(0);
      setUnlocked(true);
    }
  }

  if (unlocked) return <>{children}</>;

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none select-none blur-[2px]">{children}</div>

      <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4">
        <section className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-white shadow-2xl backdrop-blur-xl">
          <div className="mb-4 flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
              {locked ? <Lock className="size-5" /> : <ShieldCheck className="size-5" />}
            </span>
            <div>
              <h2 className="text-lg font-semibold">{t("accessGate.title")}</h2>
              <p className="text-sm text-slate-300">{t("accessGate.subtitle")}</p>
            </div>
          </div>
          <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            {t("accessGate.mustPassBoth")}
          </p>

          {loading ? (
            <p className="text-sm text-slate-300">{t("accessGate.loading")}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  {t("accessGate.challengeMath")}
                </p>
                <p className="mt-1 text-xl font-bold tracking-wide">
                  {hasChallenge
                    ? challengePrompt
                    : busy
                      ? t("accessGate.loading")
                      : t("accessGate.newChallenge")}
                </p>
                {remainingChallenge > 0 && (
                  <p className="mt-1 text-xs text-slate-400">
                    {t("accessGate.expires", { time: formatCountdown(remainingChallenge) })}
                  </p>
                )}
              </div>

              <label className="block">
                <span className="mb-1 block text-sm text-slate-200">{t("accessGate.answer")}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9-]*"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={busy || locked || mathPassed}
                  className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-hidden ring-emerald-400/40 transition focus:ring-2"
                  placeholder={t("accessGate.placeholder")}
                />
              </label>

              {mathPassed && (
                <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                  {t("accessGate.mathPassed")}
                </p>
              )}

              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  {t("accessGate.challengeVisual")}
                </p>
                <p className="mt-1 text-sm text-slate-200">{t("accessGate.imageInstruction")}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {t("accessGate.imageProgress", { count: imageProgress.length, total: visualChallenge.targetOrder.length })}
                </p>
                <div className="mt-2 flex gap-2 text-xs text-slate-300">
                  {visualChallenge.targetOrder.map((id, idx) => {
                    const card = visualChallenge.choices.find((c) => c.id === id);
                    return (
                      <span key={id} className="rounded-md border border-white/15 bg-white/5 px-2 py-1">
                        {idx + 1}. {card?.symbol ?? "?"}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {visualChallenge.choices.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleImagePick(card.id)}
                      disabled={locked || busy || !mathPassed || imageProgress.includes(card.id)}
                      className="overflow-hidden rounded-lg border border-white/20 bg-black/30 transition hover:border-emerald-400/60 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <div
                        className={`flex h-16 w-full items-center justify-center bg-gradient-to-br ${card.color} text-2xl font-black text-white`}
                      >
                        {card.symbol}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <label className="sr-only" aria-hidden="true">
                Leave this field empty
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  name="company"
                />
              </label>

              {errorText && (
                <p className="flex items-center gap-2 text-sm text-rose-300">
                  <ShieldX className="size-4" />
                  {errorText}
                </p>
              )}

              {locked && <p className="text-sm font-medium text-amber-300">{lockLabel}</p>}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy || locked || !answer.trim() || mathPassed}
                  className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {t("accessGate.verify")}
                </button>
                <button
                  type="button"
                  onClick={() => void refreshChallenge()}
                  disabled={busy || locked}
                  className="rounded-lg border border-white/20 px-4 py-2 text-sm text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {t("accessGate.newChallenge")}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

function useNowTick(enabled: boolean) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [enabled]);

  useEffect(() => {
    if (enabled) return;
    setNow(Date.now());
  }, [enabled]);

  return now;
}