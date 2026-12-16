import "server-only";
import path from "node:path";
import { io } from "next/cache";

// Postgres database.
// - Supabase (production): set DATABASE_URL in .env.local to the Supabase
//   connection string (Connect → "Transaction pooler"). Uses the `postgres` driver.
// - Local fallback: with no DATABASE_URL, an embedded Postgres (PGlite) stores
//   data in ./data/pglite (or DATABASE_PATH), so the site runs without any setup.
// Both run the same SQL. Always pass values as $1, $2 … parameters, never in the text.

type Driver = {
  query<T>(text: string, params: unknown[]): Promise<T[]>;
  exec(text: string): Promise<void>;
};

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    company TEXT,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
  );

  CREATE TABLE IF NOT EXISTS quotes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_slug TEXT NOT NULL,
    material TEXT,
    quantity INTEGER NOT NULL,
    details TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'estimated',
    estimate_json TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- "Start a project" requests from the public site (user_id set when logged in).
  CREATE TABLE IF NOT EXISTS project_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    stage TEXT NOT NULL,
    services_json TEXT NOT NULL,
    quantity TEXT,
    timeline TEXT,
    budget TEXT,
    name TEXT NOT NULL,
    company TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    nda BOOLEAN NOT NULL DEFAULT false,
    reference_link TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS idx_project_requests_user ON project_requests(user_id);

  -- "Notify me" sign-ups for AI tools that are coming soon.
  CREATE TABLE IF NOT EXISTS waitlist (
    email TEXT NOT NULL,
    tool TEXT NOT NULL,
    company TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (email, tool)
  );

  -- Fixed-window counters for rate limiting (see src/lib/security.ts).
  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    window_start TIMESTAMPTZ NOT NULL,
    count INTEGER NOT NULL
  );

  -- One row per message; content is the exact JSON the Claude API needs
  -- (TEXT, not JSONB, so stored turns replay byte-for-byte).
  CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content_json TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS idx_chat_messages_user ON chat_messages(user_id, id);

  -- Supabase exposes the public schema through its REST API. Row Level Security
  -- with no policies blocks that API completely; the website connects directly
  -- as the database owner and is not affected.
  ALTER TABLE users ENABLE ROW LEVEL SECURITY;
  ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
  ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
  ALTER TABLE project_requests ENABLE ROW LEVEL SECURITY;
  ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
  ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
  ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
`;

async function connect(): Promise<Driver> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    const sql = postgres(url, {
      prepare: false, // required by Supabase's transaction pooler
      max: 5,
      idle_timeout: 20,
      ssl: local ? false : "require",
    });
    return {
      query: async <T,>(text: string, params: unknown[]) =>
        (await sql.unsafe(text, params as Parameters<typeof sql.unsafe>[1])) as unknown as T[],
      exec: async (text) => {
        await sql.unsafe(text);
      },
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "pglite"));
  return {
    query: async <T,>(text: string, params: unknown[]) => (await pg.query<T>(text, params)).rows,
    exec: async (text) => {
      await pg.exec(text);
    },
  };
}

async function init(): Promise<Driver> {
  const driver = await connect();
  // The advisory lock stops two server processes creating tables at the same time.
  await driver.exec(`BEGIN; SELECT pg_advisory_xact_lock(724001); ${SCHEMA} COMMIT;`);
  return driver;
}

declare global {
  var __db: Promise<Driver> | undefined;
}

// One connection (pool) per server process, reused across hot reloads in dev.
function driver(): Promise<Driver> {
  if (!globalThis.__db) {
    globalThis.__db = init().catch((err) => {
      globalThis.__db = undefined; // retry on the next request
      throw err;
    });
  }
  return globalThis.__db;
}

/** Runs a parameterized query and returns all rows. */
export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await io(); // tells Cache Components a real-time read follows (the driver reads the clock)
  return (await driver()).query<T>(text, params);
}

/** Runs a parameterized query and returns the first row, or undefined. */
export async function queryOne<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await query<T>(text, params))[0];
}

/** Timestamps come back as Date objects; the app passes ISO strings around. */
export const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v));
