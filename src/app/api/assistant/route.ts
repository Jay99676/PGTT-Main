import { site } from "@/config/site";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { anthropic, ASSISTANT_SYSTEM, FALLBACK_BETA, MODEL } from "@/lib/ai";
import { getOptionalUser } from "@/lib/auth";
import { appendChat, clearChat, loadChat } from "@/lib/data";
import { isSameOrigin, LIMITS, MAX_CHAT_MESSAGES, rateLimit } from "@/lib/security";

// Portal assistant. History is stored server-side (chat_messages) and only
// ever appended to, so earlier assistant turns - thinking blocks included -
// are replayed to the API unchanged. The browser sends only the new message
// and receives the reply as a plain-text stream.

const Body = z.object({ message: z.string().trim().min(1).max(4000) });

type Block = Anthropic.Beta.BetaContentBlock;

// After a mid-output fallback, blocks before the last `fallback` block other
// than text/fallback must not be echoed back (see Claude API fallback docs).
function contentToStore(content: Block[]): Block[] {
  const lastFallback = content.findLastIndex((b) => b.type === "fallback");
  if (lastFallback === -1) return content;
  return content.filter(
    (b, i) => i >= lastFallback || b.type === "text" || b.type === "fallback",
  );
}

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export async function POST(req: Request) {
  if (!site.features.aiTools) return text("Not found", 404);
  if (!isSameOrigin(req)) return text("Forbidden", 403);
  const user = await getOptionalUser();
  if (!user) return text("Unauthorized", 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return text("Invalid message", 400);

  const history = await loadChat(user.id);
  if (history.length >= MAX_CHAT_MESSAGES) {
    return text("This conversation is full. Press Clear to start a new one.", 429);
  }
  if (!(await rateLimit(`chat-user:${user.id}`, LIMITS.chatPerUser))) {
    return text("You've sent a lot of messages. Please wait a while and try again.", 429);
  }

  const userMessage: Anthropic.Beta.BetaMessageParam = { role: "user", content: parsed.data.message };

  const stream = anthropic.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: [{ type: "text", text: ASSISTANT_SYSTEM, cache_control: { type: "ephemeral" } }],
    cache_control: { type: "ephemeral" },
    messages: [...history, userMessage],
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(
            encoder.encode("\n\nSorry, I can't help with that. Please contact our team directly."),
          );
          // A refused turn is not stored, so the conversation stays clean.
        } else {
          await appendChat(user.id, userMessage);
          await appendChat(user.id, { role: "assistant", content: contentToStore(final.content) });
        }
      } catch (err) {
        console.error("Assistant stream failed:", err);
        const msg =
          err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.CredentialsError
            ? "The AI service is not configured (missing ANTHROPIC_API_KEY)."
            : err instanceof Anthropic.RateLimitError
              ? "The assistant is busy right now. Please try again shortly."
              : "Something went wrong. Please try again.";
        controller.enqueue(encoder.encode(`\n\n[${msg}]`));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function DELETE(req: Request) {
  if (!site.features.aiTools) return text("Not found", 404);
  if (!isSameOrigin(req)) return text("Forbidden", 403);
  const user = await getOptionalUser();
  if (!user) return text("Unauthorized", 401);
  await clearChat(user.id);
  return new Response(null, { status: 204 });
}
