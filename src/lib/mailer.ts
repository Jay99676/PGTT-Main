import "server-only";
import nodemailer from "nodemailer";
import { site } from "@/config/site";
import { services } from "@/content/catalog";
import { projectStages } from "@/content/project-form";
import type { ProjectRequestInput } from "@/lib/data";

// Sends each "Start a project" enquiry to the company inbox, so no enquiry is
// lost even when the database isn't available. Settings (in .env.local or the
// host's environment variables, see docs/email-setup.md):
//   SMTP_HOST, SMTP_PORT (default 587), SMTP_USER, SMTP_PASS
//   SMTP_FROM   sender address (default: SMTP_USER)
//   ENQUIRY_TO  where enquiries go (default: site.contact.email)

export function emailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function emailProjectRequest(p: ProjectRequestInput): Promise<void> {
  const port = Number(process.env.SMTP_PORT ?? 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = SSL from the start; 587 = upgrades with STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const serviceNames = p.services.map((slug) => services.find((s) => s.slug === slug)?.name ?? slug);
  const stage = projectStages.find((s) => s.value === p.stage)?.label ?? p.stage;

  const rows: [string, string | undefined][] = [
    ["Name", p.name],
    ["Company", p.company],
    ["Email", p.email],
    ["Phone", p.phone],
    ["Product", p.productName],
    ["Category", p.category],
    ["Stage", stage],
    ["Services wanted", serviceNames.join(", ") || undefined],
    ["Quantity", p.quantity],
    ["Timeline", p.timeline],
    ["Budget", p.budget],
    ["NDA requested", p.nda ? "Yes" : "No"],
    ["Reference link", p.referenceLink],
  ];

  const text = [
    "New project request from the website.",
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    "",
    "Description:",
    p.description,
    "",
    "Reply to this email to answer the customer directly.",
  ].join("\n");

  await transport.sendMail({
    from: { name: `${site.name} website`, address: process.env.SMTP_FROM || process.env.SMTP_USER! },
    to: process.env.ENQUIRY_TO || site.contact.email,
    replyTo: { name: oneLine(p.name), address: p.email },
    subject: oneLine(`New project request: ${p.productName}${p.company ? ` (${p.company})` : ""}`),
    text,
  });
}
