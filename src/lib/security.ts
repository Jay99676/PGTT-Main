import "server-only";
import { headers } from "next/headers";
import { queryOne } from "./db";

// Central security helpers: rate limits, client IP, same-origin checks.
// Limits are deliberately conservative: every AI call costs money.

export const LIMITS = {
  loginPerEmail: { limit: 5, windowMs: 15 * 60_000 }, // stops password guessing on one account
  loginPerIp: { limit: 20, windowMs: 15 * 60_000 }, // stops spraying many accounts
  signupPerIp: { limit: 5, windowMs: 60 * 60_000 },
  quotesPerUser: { limit: 20, windowMs: 24 * 60 * 60_000 },
  chatPerUser: { limit: 60, windowMs: 60 * 60_000 },
  projectRequestsPerIp: { limit: 5, windowMs: 60 * 60_000 }, // public form: stops spam floods
  waitlistPerIp: { limit: 10, windowMs: 60 * 60_000 }, // public form: stops spam floods
} as const;

/** Max stored chat messages per user. History is append-only, so past this the user must clear it. */
export const MAX_CHAT_MESSAGES = 200;

/**
 * Fixed-window rate limit in the database. Returns true if the action is
 * allowed (and counts it), false if the caller is over the limit.
 * One atomic statement, so parallel requests can't slip past the limit.
 * Call only from server actions / route handlers.
 */
export async function rateLimit(key: string, opts: { limit: number; windowMs: number }): Promise<boolean> {
  try {
    return await rateLimitInDb(key, opts);
  } catch (err) {
    // No database (e.g. before launch): fall back to a per-server-process counter
    // so spam protection keeps working and the enquiry can still be emailed.
    console.error("Rate limit: database unavailable, using in-memory fallback:", err);
    return rateLimitInMemory(key, opts);
  }
}

const memoryHits = new Map<string, { start: number; count: number }>();

function rateLimitInMemory(key: string, { limit, windowMs }: { limit: number; windowMs: number }): boolean {
  const now = Date.now();
  const hit = memoryHits.get(key);
  if (!hit || hit.start <= now - windowMs) {
    if (memoryHits.size > 10_000) memoryHits.clear(); // keep memory bounded
    memoryHits.set(key, { start: now, count: 1 });
    return 1 <= limit;
  }
  hit.count += 1;
  return hit.count <= limit;
}

async function rateLimitInDb(key: string, { limit, windowMs }: { limit: number; windowMs: number }): Promise<boolean> {
  const row = await queryOne<{ count: number }>(
    `INSERT INTO rate_limits AS r (key, window_start, count) VALUES ($1, now(), 1)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN r.window_start <= now() - make_interval(secs => $2) THEN 1 ELSE r.count + 1 END,
       window_start = CASE WHEN r.window_start <= now() - make_interval(secs => $2) THEN now() ELSE r.window_start END
     RETURNING count`,
    [key, windowMs / 1000],
  );
  return (row?.count ?? 1) <= limit;
}

/** Best-effort client IP. Behind a proxy/host (e.g. Vercel) this is the first X-Forwarded-For entry. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * CSRF defence for route handlers (server actions already get this from Next.js):
 * a state-changing request must come from a page on our own host.
 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
