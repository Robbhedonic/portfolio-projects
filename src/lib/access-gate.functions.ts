import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SHORT_LOCK_MS = 2 * 60 * 1000;
const LONG_LOCK_MS = 5 * 60 * 1000;
const MAX_FAILS_BEFORE_LONG_LOCK = 3;
const MIN_HUMAN_SOLVE_MS = 1200;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;

const attempts = new Map<string, { fails: number; lockUntil: number; lastFailAt: number }>();
const challenges = new Map<
  string,
  {
    answer: number;
    issuedAt: number;
    expiresAt: number;
    fingerprint: string;
  }
>();

const IssueInput = z.object({
  fingerprint: z.string().min(12).max(128),
});

const VerifyInput = z.object({
  token: z.string().uuid(),
  answer: z.string().trim().min(1).max(16),
  elapsedMs: z.number().int().min(0).max(60_000),
  honeypot: z.string().max(200).optional(),
  fingerprint: z.string().min(12).max(128),
});

function extractIp(ctx: unknown): string {
  const request =
    ctx && typeof ctx === "object" && "request" in ctx
      ? ((ctx as { request?: Request }).request ?? null)
      : null;
  const headers = request?.headers;
  if (!headers) return "unknown";
  const xff = headers.get("x-forwarded-for") ?? "";
  const realIp = headers.get("x-real-ip") ?? headers.get("cf-connecting-ip") ?? "";
  const ip = (xff.split(",")[0] ?? realIp).trim();
  return ip || "unknown";
}

function challengeKey(fingerprint: string, ip: string): string {
  return `${fingerprint}::${ip}`;
}

function sweep(now: number) {
  for (const [k, v] of challenges.entries()) {
    if (v.expiresAt <= now) challenges.delete(k);
  }
  for (const [k, v] of attempts.entries()) {
    if (v.lockUntil < now - 60 * 60 * 1000) attempts.delete(k);
  }
}

function applyFailure(key: string, now: number) {
  const state = attempts.get(key) ?? { fails: 0, lockUntil: 0, lastFailAt: 0 };
  if (now - state.lastFailAt > 30 * 60 * 1000) state.fails = 0;
  state.fails += 1;
  state.lastFailAt = now;
  const lockMs = state.fails >= MAX_FAILS_BEFORE_LONG_LOCK ? LONG_LOCK_MS : SHORT_LOCK_MS;
  state.lockUntil = now + lockMs;
  attempts.set(key, state);
  return { lockMs, lockUntil: state.lockUntil, fails: state.fails };
}

function createPuzzle() {
  const left = Math.floor(Math.random() * 18) + 2;
  const right = Math.floor(Math.random() * 8) + 2;
  if (Math.random() > 0.5) {
    return { prompt: `${left} + ${right}`, answer: left + right };
  }
  const product = left * right;
  return { prompt: `${product} / ${right}`, answer: left };
}

export const issueAccessChallenge = createServerFn({ method: "POST" })
  .validator((data) => IssueInput.parse(data))
  .handler(async (ctx) => {
    const now = Date.now();
    sweep(now);

    const ip = extractIp(ctx);
    const key = challengeKey(ctx.data.fingerprint, ip);
    const lockUntil = attempts.get(key)?.lockUntil ?? 0;

    if (lockUntil > now) {
      return {
        ok: false as const,
        reason: "locked" as const,
        lockUntil,
      };
    }

    const puzzle = createPuzzle();
    const token = crypto.randomUUID();
    challenges.set(token, {
      answer: puzzle.answer,
      issuedAt: now,
      expiresAt: now + CHALLENGE_TTL_MS,
      fingerprint: ctx.data.fingerprint,
    });

    return {
      ok: true as const,
      token,
      prompt: puzzle.prompt,
      expiresAt: now + CHALLENGE_TTL_MS,
    };
  });

export const verifyAccessChallenge = createServerFn({ method: "POST" })
  .validator((data) => VerifyInput.parse(data))
  .handler(async (ctx) => {
    const now = Date.now();
    sweep(now);

    const ip = extractIp(ctx);
    const key = challengeKey(ctx.data.fingerprint, ip);
    const lockUntil = attempts.get(key)?.lockUntil ?? 0;
    if (lockUntil > now) {
      return {
        ok: false as const,
        reason: "locked" as const,
        lockUntil,
      };
    }

    // Hidden field and ultra-fast solve time are common bot fingerprints.
    if ((ctx.data.honeypot ?? "").trim() !== "" || ctx.data.elapsedMs < MIN_HUMAN_SOLVE_MS) {
      const failed = applyFailure(key, now);
      return {
        ok: false as const,
        reason: "bot_suspected" as const,
        lockUntil: failed.lockUntil,
      };
    }

    const challenge = challenges.get(ctx.data.token);
    challenges.delete(ctx.data.token);

    if (!challenge || challenge.expiresAt <= now || challenge.fingerprint !== ctx.data.fingerprint) {
      const failed = applyFailure(key, now);
      return {
        ok: false as const,
        reason: "expired" as const,
        lockUntil: failed.lockUntil,
      };
    }

    const answer = Number.parseInt(ctx.data.answer, 10);
    if (!Number.isFinite(answer) || answer !== challenge.answer) {
      const failed = applyFailure(key, now);
      return {
        ok: false as const,
        reason: "wrong" as const,
        lockUntil: failed.lockUntil,
      };
    }

    attempts.delete(key);
    return {
      ok: true as const,
      trustedUntil: now + 12 * 60 * 60 * 1000,
    };
  });