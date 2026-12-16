"use server";

import { z } from "zod";
import { joinWaitlist } from "@/lib/data";
import { clientIp, LIMITS, rateLimit } from "@/lib/security";

export type WaitlistState = { error?: string; ok?: string } | undefined;


const WaitlistSchema = z.object({
  email: z.email("Please enter a valid email address.").max(200).toLowerCase(),
  tool: z.enum(["ai-tools"]), // one list until the owner decides which tools to build
  company: z.string().trim().max(120).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export async function joinToolWaitlist(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const parsed = WaitlistSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    if (parsed.error.issues[0].path[0] === "website") return { ok: "Thanks! You're on the list." };
    return { error: parsed.error.issues[0].message };
  }
  if (!(await rateLimit(`waitlist-ip:${await clientIp()}`, LIMITS.waitlistPerIp))) {
    return { error: "Too many sign-ups from your network. Please try again later." };
  }
  const { email, tool, company } = parsed.data;
  try {
    const added = await joinWaitlist(email, tool, company || undefined);
    return { ok: added ? "Thanks! We'll email you once, when it launches." : "You're already on the list. We'll be in touch." };
  } catch (err) {
    console.error("Waitlist sign-up failed:", err);
    return { error: "Something went wrong. Please try again." };
  }
}
