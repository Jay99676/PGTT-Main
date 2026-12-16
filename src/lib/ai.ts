import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { site } from "@/config/site";
import { services, type Service } from "@/content/catalog";

// All Claude API usage lives here. The client resolves credentials from
// ANTHROPIC_API_KEY (or an `ant auth login` profile) automatically.
export const anthropic = new Anthropic();

export const MODEL = "claude-opus-5-5";

// Server-side refusal fallback: if the model declines for policy reasons the
// API retries on its default fallback model inside the same call.
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

function catalogText(list: Service[] = services) {
  return list
    .map(
      (s) =>
        `## ${s.name} (id: ${s.slug})\n${s.description}\nDeliverables: ${s.deliverables.join("; ")}\nTypical duration: ${s.duration}`,
    )
    .join("\n\n");
}

// Kept byte-stable (no dates, no per-user data) so prompt caching works.
const COMPANY_CONTEXT = `You work for ${site.name}, a product development company: we design, engineer, prototype and set up manufacturing for our clients' products.

# Service catalog
${catalogText()}`;

// ---------------------------------------------------------------------------
// Instant quote estimator
// ---------------------------------------------------------------------------

export const QuoteEstimate = z.object({
  summary: z.string().describe("Two or three sentences describing the job as understood."),
  recommendedService: z.string().describe("Catalog id of the best-fit service."),
  recommendedMaterial: z.string(),
  currency: z.string().describe("ISO currency code, e.g. USD."),
  unitPriceLow: z.number(),
  unitPriceHigh: z.number(),
  toolingCost: z.number().nullable().describe("One-time tooling/setup cost, or null if none."),
  leadTime: z.string(),
  assumptions: z.array(z.string()),
  designTips: z.array(z.string()).describe("Design-for-manufacturing suggestions that could lower cost."),
  questionsForClient: z.array(z.string()).describe("Information our engineers still need to firm up the price."),
});
export type QuoteEstimate = z.infer<typeof QuoteEstimate>;

const QUOTE_SYSTEM = `${COMPANY_CONTEXT}

# Your task
You produce preliminary, non-binding price estimates for client quote requests.
- Base estimates on the services, deliverables and durations above and on the complexity described. No price guide is configured yet, so keep ranges wide and say so in the assumptions.
- Give an honest low–high range rather than false precision. Wider ranges are fine when details are missing.
- If the request fits a different service better than the one the client picked, recommend that one and explain why in the summary.
- If a requested material is not in the catalog, pick the closest catalog material and say so in the assumptions.
- Keep each list item to one sentence. Our engineering team reviews every estimate before a formal quote is issued.`;

export class AIRefusalError extends Error {}

export async function estimateQuote(input: {
  service: Service;
  material: string;
  quantity: number;
  details: string;
}): Promise<QuoteEstimate> {
  const response = await anthropic.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(QuoteEstimate) },
    system: [{ type: "text", text: QUOTE_SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: [
      {
        role: "user",
        content: `Client quote request
Selected service: ${input.service.name} (id: ${input.service.slug})
Material: ${input.material || "not specified"}
Quantity: ${input.quantity}
Part description and requirements:
${input.details}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new AIRefusalError("The estimator could not process this request.");
  }
  if (!response.parsed_output) {
    throw new Error(`Estimator returned no structured output (stop_reason: ${response.stop_reason}).`);
  }
  return response.parsed_output;
}

// ---------------------------------------------------------------------------
// Client assistant (chat)
// ---------------------------------------------------------------------------

export const ASSISTANT_SYSTEM = `${COMPANY_CONTEXT}

# Your role
You are the ${site.shortName} manufacturing assistant inside the client portal. Help clients:
- choose the right process and material for their part,
- understand design-for-manufacturing trade-offs, tolerances, finishes and lead times,
- prepare a good quote request.

Rules:
- Only describe services, materials and capabilities that appear in the catalog. If asked about something we don't offer, say so plainly.
- Never promise a firm price or delivery date. For pricing, point the client to the "New quote" page, which produces an estimate our engineers then confirm.
- For order-specific questions (status, invoices, changes), direct the client to ${site.contact.email}.
- Keep answers short and practical; use bullet lists for comparisons.`;
