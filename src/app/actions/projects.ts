"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { site } from "@/config/site";
import { services } from "@/content/catalog";
import { projectBudgets, projectCategories, projectStages, projectTimelines } from "@/content/project-form";
import { getOptionalUser } from "@/lib/auth";
import { insertProjectRequest } from "@/lib/data";
import { emailConfigured, emailProjectRequest } from "@/lib/mailer";
import { clientIp, LIMITS, rateLimit } from "@/lib/security";

export type ProjectFormState = { error?: string; field?: string } | undefined;

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const serviceSlugs = services.map((s) => s.slug) as [string, ...string[]];

const ProjectSchema = z.object({
  productName: z.string().trim().min(2, "Please give your product a name.").max(120),
  description: z.string().trim().min(20, "Please describe your product in a sentence or two.").max(5000),
  category: z.enum(projectCategories, { error: "Please choose a category." }),
  stage: z.enum(projectStages.map((s) => s.value) as [string, ...string[]], { error: "Please tell us where you are." }),
  services: z.array(z.enum(serviceSlugs)).max(serviceSlugs.length).default([]),
  quantity: optional(60),
  timeline: z.enum(projectTimelines).optional(),
  budget: z.enum(projectBudgets).optional(),
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  company: optional(120),
  email: z.email("Please enter a valid email address.").max(200).toLowerCase(),
  phone: optional(40),
  nda: z.literal("on").optional(),
  referenceLink: z
    .union([z.literal(""), z.url({ protocol: /^https?$/, error: "Reference link must start with http:// or https://" }).max(500)])
    .optional()
    .transform((v) => (v ? v : undefined)),
  website: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export async function submitProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const raw = Object.fromEntries(formData);
  const parsed = ProjectSchema.safeParse({
    ...raw,
    services: formData.getAll("services"),
    timeline: raw.timeline || undefined,
    budget: raw.budget || undefined,
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue.path[0] === "website") redirect("/start-a-project/thanks"); // silently drop bots
    return { error: issue.message, field: String(issue.path[0] ?? "") };
  }

  if (!(await rateLimit(`project-ip:${await clientIp()}`, LIMITS.projectRequestsPerIp))) {
    return { error: "Too many requests from your network. Please email us instead, or try again in an hour." };
  }

  const { nda, ...data } = parsed.data;
  const { website, ...rest } = data;
  void website; // honeypot, not stored
  const request = { ...rest, nda: nda === "on" };

  // Save to the database AND email the company inbox. The request only fails
  // when neither worked, so an enquiry is never lost while the database is
  // missing (e.g. before the real launch) or the email settings are not filled in.
  let saved = false;
  try {
    const user = await getOptionalUser().catch(() => null);
    await insertProjectRequest(user?.id ?? null, request);
    saved = true;
  } catch (err) {
    console.error("Saving project request failed:", err);
  }

  let emailed = false;
  if (emailConfigured()) {
    try {
      await emailProjectRequest(request);
      emailed = true;
    } catch (err) {
      console.error("Emailing project request failed:", err);
    }
  }

  if (!saved && !emailed) {
    return { error: `Something went wrong sending your request. Please try again or email us at ${site.contact.email}.` };
  }
  redirect("/start-a-project/thanks");
}
