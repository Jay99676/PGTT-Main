"use server";

import Anthropic from "@anthropic-ai/sdk";
import { redirect } from "next/navigation";
import { z } from "zod";
import { site } from "@/config/site";
import { getService } from "@/content/catalog";
import { AIRefusalError, estimateQuote } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { insertQuote } from "@/lib/data";
import { LIMITS, rateLimit } from "@/lib/security";

export type QuoteFormState = { error?: string } | undefined;

const QuoteSchema = z.object({
  service: z.string().min(1, "Choose a service."),
  material: z.string().trim().max(100).default(""),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1.").max(10_000_000),
  details: z.string().trim().min(20, "Please describe the part in at least a sentence or two.").max(5000),
});

export async function requestQuote(_prev: QuoteFormState, formData: FormData): Promise<QuoteFormState> {
  if (!site.features.aiTools) return { error: "Instant Quote is coming soon." };
  const user = await getCurrentUser();

  const parsed = QuoteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { service: slug, material, quantity, details } = parsed.data;
  const service = getService(slug);
  if (!service) return { error: "Unknown service." };

  if (!(await rateLimit(`quote-user:${user.id}`, LIMITS.quotesPerUser))) {
    return { error: "You've reached today's limit for instant estimates. Please contact our team for more quotes." };
  }

  let quoteId: string;
  try {
    const estimate = await estimateQuote({ service, material, quantity, details });
    quoteId = await insertQuote(user.id, { serviceSlug: service.slug, material, quantity, details, estimate });
  } catch (err) {
    console.error("Quote estimate failed:", err);
    if (err instanceof AIRefusalError) {
      return { error: "We couldn't generate an automatic estimate for this request. Please contact our sales team." };
    }
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.CredentialsError) {
      return { error: "The AI service is not configured. Set ANTHROPIC_API_KEY on the server." };
    }
    if (err instanceof Anthropic.RateLimitError) {
      return { error: "The estimator is busy right now. Please try again in a minute." };
    }
    return { error: "Something went wrong while generating your estimate. Please try again." };
  }

  redirect(`/portal/quotes/${quoteId}`);
}
