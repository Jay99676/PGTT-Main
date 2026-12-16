import "server-only";
import { randomUUID } from "node:crypto";
import type Anthropic from "@anthropic-ai/sdk";
import { iso, query, queryOne } from "./db";
import { getCurrentUser } from "./auth";
import type { QuoteEstimate } from "./ai";

// Data access for portal records. Exported readers resolve the current user
// themselves, so a caller can never ask for another client's data.

export type Quote = {
  id: string;
  serviceSlug: string;
  material: string | null;
  quantity: number;
  details: string;
  status: string;
  estimate: QuoteEstimate | null;
  createdAt: string;
};

type QuoteRow = {
  id: string;
  service_slug: string;
  material: string | null;
  quantity: number;
  details: string;
  status: string;
  estimate_json: string | null;
  created_at: Date | string;
};

const toQuote = (r: QuoteRow): Quote => ({
  id: r.id,
  serviceSlug: r.service_slug,
  material: r.material,
  quantity: r.quantity,
  details: r.details,
  status: r.status,
  estimate: r.estimate_json ? (JSON.parse(r.estimate_json) as QuoteEstimate) : null,
  createdAt: iso(r.created_at),
});

export async function listMyQuotes(): Promise<Quote[]> {
  const user = await getCurrentUser();
  const rows = await query<QuoteRow>("SELECT * FROM quotes WHERE user_id = $1 ORDER BY created_at DESC", [user.id]);
  return rows.map(toQuote);
}

export async function getMyQuote(id: string): Promise<Quote | null> {
  const user = await getCurrentUser();
  const row = await queryOne<QuoteRow>("SELECT * FROM quotes WHERE id = $1 AND user_id = $2", [id, user.id]);
  return row ? toQuote(row) : null;
}

export async function insertQuote(
  userId: string,
  q: { serviceSlug: string; material: string; quantity: number; details: string; estimate: QuoteEstimate },
) {
  const id = randomUUID();
  await query(
    `INSERT INTO quotes (id, user_id, service_slug, material, quantity, details, status, estimate_json)
     VALUES ($1, $2, $3, $4, $5, $6, 'estimated', $7)`,
    [id, userId, q.serviceSlug, q.material || null, q.quantity, q.details, JSON.stringify(q.estimate)],
  );
  return id;
}

// ---- assistant chat history ----------------------------------------------

export async function loadChat(userId: string): Promise<Anthropic.Beta.BetaMessageParam[]> {
  const rows = await query<{ role: "user" | "assistant"; content_json: string }>(
    "SELECT role, content_json FROM chat_messages WHERE user_id = $1 ORDER BY id",
    [userId],
  );
  return rows.map((r) => ({ role: r.role, content: JSON.parse(r.content_json) }));
}

export async function appendChat(userId: string, message: Anthropic.Beta.BetaMessageParam) {
  await query("INSERT INTO chat_messages (user_id, role, content_json) VALUES ($1, $2, $3)", [
    userId,
    message.role,
    JSON.stringify(message.content),
  ]);
}

export async function clearChat(userId: string) {
  await query("DELETE FROM chat_messages WHERE user_id = $1", [userId]);
}

/** Plain-text view of the stored chat, for rendering in the UI. */
export async function getMyChatTranscript(): Promise<{ role: "user" | "assistant"; text: string }[]> {
  const user = await getCurrentUser();
  const rows = await query<{ role: "user" | "assistant"; content_json: string }>(
    "SELECT role, content_json FROM chat_messages WHERE user_id = $1 ORDER BY id",
    [user.id],
  );
  return rows
    .map((r) => {
      const content = JSON.parse(r.content_json) as string | { type: string; text?: string }[];
      const text =
        typeof content === "string"
          ? content
          : content
              .filter((b) => b.type === "text")
              .map((b) => b.text ?? "")
              .join("");
      return { role: r.role, text };
    })
    .filter((m) => m.text.trim().length > 0);
}

// ---------------------------------------------------------------------------
// Project requests ("Start a project") and AI-tool waitlist
// ---------------------------------------------------------------------------

export type ProjectRequestInput = {
  productName: string;
  description: string;
  category: string;
  stage: string;
  services: string[];
  quantity?: string;
  timeline?: string;
  budget?: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  nda: boolean;
  referenceLink?: string;
};

export type ProjectRequest = ProjectRequestInput & { id: string; status: string; createdAt: string };

type ProjectRow = {
  id: string;
  product_name: string;
  description: string;
  category: string;
  stage: string;
  services_json: string;
  quantity: string | null;
  timeline: string | null;
  budget: string | null;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  nda: boolean;
  reference_link: string | null;
  status: string;
  created_at: Date | string;
};

const toProject = (r: ProjectRow): ProjectRequest => ({
  id: r.id,
  productName: r.product_name,
  description: r.description,
  category: r.category,
  stage: r.stage,
  services: JSON.parse(r.services_json) as string[],
  quantity: r.quantity ?? undefined,
  timeline: r.timeline ?? undefined,
  budget: r.budget ?? undefined,
  name: r.name,
  company: r.company ?? undefined,
  email: r.email,
  phone: r.phone ?? undefined,
  nda: r.nda === true,
  referenceLink: r.reference_link ?? undefined,
  status: r.status,
  createdAt: iso(r.created_at),
});

/** Called from the server action after validation. userId is the signed-in user, if any. */
export async function insertProjectRequest(userId: string | null, p: ProjectRequestInput): Promise<string> {
  const id = randomUUID();
  await query(
    `INSERT INTO project_requests (id, user_id, product_name, description, category, stage, services_json,
       quantity, timeline, budget, name, company, email, phone, nda, reference_link)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [
    id,
    userId,
    p.productName,
    p.description,
    p.category,
    p.stage,
    JSON.stringify(p.services),
    p.quantity ?? null,
    p.timeline ?? null,
    p.budget ?? null,
    p.name,
    p.company ?? null,
    p.email,
    p.phone ?? null,
    p.nda,
    p.referenceLink ?? null,
    ],
  );
  return id;
}

export async function listMyProjectRequests(): Promise<ProjectRequest[]> {
  const user = await getCurrentUser();
  const rows = await query<ProjectRow>("SELECT * FROM project_requests WHERE user_id = $1 ORDER BY created_at DESC", [
    user.id,
  ]);
  return rows.map(toProject);
}

/** Returns false when this email is already on the list for this tool. */
export async function joinWaitlist(email: string, tool: string, company?: string): Promise<boolean> {
  const rows = await query(
    "INSERT INTO waitlist (email, tool, company) VALUES ($1, $2, $3) ON CONFLICT (email, tool) DO NOTHING RETURNING email",
    [email, tool, company ?? null],
  );
  return rows.length > 0;
}

// ---------------------------------------------------------------------------
// Owner-only readers. Each checks the ADMIN_EMAILS allowlist itself.
// ---------------------------------------------------------------------------

function isAdminEmail(email: string) {
  const allow = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.toLowerCase());
}

export async function requireAdmin() {
  const user = await getCurrentUser("/admin/requests");
  return isAdminEmail(user.email) ? user : null;
}

export async function adminListProjectRequests(): Promise<ProjectRequest[] | null> {
  if (!(await requireAdmin())) return null;
  const rows = await query<ProjectRow>("SELECT * FROM project_requests ORDER BY created_at DESC LIMIT 500");
  return rows.map(toProject);
}

export async function adminListWaitlist(): Promise<{ email: string; tool: string; company: string | null; createdAt: string }[] | null> {
  if (!(await requireAdmin())) return null;
  const rows = await query<{ email: string; tool: string; company: string | null; created_at: Date | string }>(
    "SELECT email, tool, company, created_at FROM waitlist ORDER BY created_at DESC LIMIT 1000",
  );
  return rows.map((r) => ({ email: r.email, tool: r.tool, company: r.company, createdAt: iso(r.created_at) }));
}
