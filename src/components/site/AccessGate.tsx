import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lock, ShieldCheck, ShieldX } from "lucide-react";
import { issueAccessChallenge, verifyAccessChallenge } from "@/lib/access-gate.functions";
import { useI18n } from "@/lib/i18n";

const TRUST_UNTIL_KEY = "human-gate-trust-until";
const FINGERPRINT_KEY = "human-gate-fingerprint";

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getOrCreateFingerprint() {
  const existing = localStorage.getItem(FINGERPRINT_KEY);
  if (existing && existing.length >= 12) return existing;
  const created = `${crypto.randomUUID()}::${navigator.userAgent.slice(0, 40)}`;
  localStorage.setItem(FINGERPRINT_KEY, created);
  return created;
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
      const trustUntil = Number(localStorage.getItem(TRUST_UNTIL_KEY) ?? "0");
      if (trustUntil > Date.now()) {
        setUnlocked(true);
        setLoading(false);
        return;
      }
      localStorage.removeItem(TRUST_UNTIL_KEY);
      setFingerprint(getOrCreateFingerprint());
    } catch {
      setFingerprint(`mem-${Math.random().toString(36).slice(2, 14)}`);
    }
    setLoading(false);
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
    const res = await issueChallenge({ data: { fingerprint } }).catch(() => null);
    setBusy(false);

    if (!res) {
      setErrorText(t("accessGate.networkError"));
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
    setChallengeAt(Date.now());
    setChallengeExpiresAt(res.expiresAt);
    setAnswer("");
    setHoneypot("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || locked || !hasChallenge || !answer.trim() || !fingerprint) return;

    setBusy(true);
    setErrorText("");

    const res = await verifyChallenge({
      data: {
        token: challengeToken,
        answer: answer.trim(),
        elapsedMs: Date.now() - challengeAt,
        honeypot,
        fingerprint,
      },
    }).catch(() => null);

    setBusy(false);

    if (!res) {
      setErrorText(t("accessGate.networkError"));
      return;
    }

    if (res.ok) {
      setUnlocked(true);
      localStorage.setItem(TRUST_UNTIL_KEY, String(res.trustedUntil));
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

          {loading ? (
            <p className="text-sm text-slate-300">{t("accessGate.loading")}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  {t("accessGate.challenge")}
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
                  disabled={busy || locked}
                  className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-hidden ring-emerald-400/40 transition focus:ring-2"
                  placeholder={t("accessGate.placeholder")}
                />
              </label>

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
                  disabled={busy || locked || !answer.trim()}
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