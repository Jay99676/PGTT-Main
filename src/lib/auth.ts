import "server-only";
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query, queryOne } from "./db";

// Data Access Layer for authentication. Every portal page, server action and
// route handler must go through getCurrentUser()/requireUserId() so the
// session is verified close to the data.

const COOKIE = "session";
const SESSION_DAYS = 30;

export type User = { id: string; name: string; email: string; company: string | null };

// ---- passwords ------------------------------------------------------------

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

// ---- users ----------------------------------------------------------------

export async function createUser(input: { name: string; email: string; company?: string; password: string }) {
  const id = randomUUID();
  await query("INSERT INTO users (id, email, name, company, password_hash) VALUES ($1, $2, $3, $4, $5)", [
    id,
    input.email.toLowerCase(),
    input.name,
    input.company || null,
    hashPassword(input.password),
  ]);
  return id;
}

export async function emailTaken(email: string) {
  return !!(await queryOne("SELECT 1 FROM users WHERE email = $1", [email.toLowerCase()]));
}

// Used when the email doesn't exist, so a failed login takes the same time
// either way and attackers can't detect which emails have accounts.
const DUMMY_HASH = hashPassword(randomBytes(16).toString("hex"));

export async function checkCredentials(email: string, password: string): Promise<string | null> {
  const row = await queryOne<{ id: string; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [email.toLowerCase()],
  );
  const ok = verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  return row && ok ? row.id : null;
}

// ---- sessions -------------------------------------------------------------

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expires = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await query("DELETE FROM sessions WHERE expires_at < now()"); // housekeeping
  await query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    sha256(token),
    userId,
    new Date(expires),
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

/** Returns the signed-in user, or null. Reads cookies, so callers must sit behind <Suspense>. */
export async function getOptionalUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = await queryOne<User>(
    `SELECT u.id, u.name, u.email, u.company
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)],
  );
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, company: row.company };
}

/**
 * Only same-site paths are allowed as a post-login destination, so a crafted
 * link (?next=https://evil.example) can't bounce users to another site.
 */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 200) return "/portal";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/portal";
  return value;
}

/** Returns the signed-in user or redirects to /login (then back to `returnTo`). */
export async function getCurrentUser(returnTo?: string): Promise<User> {
  const user = await getOptionalUser();
  if (!user) redirect(returnTo ? `/login?next=${encodeURIComponent(safeNext(returnTo))}` : "/login");
  return user;
}
