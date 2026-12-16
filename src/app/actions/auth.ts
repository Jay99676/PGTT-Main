"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkCredentials, createUser, emailTaken, endSession, safeNext, startSession } from "@/lib/auth";
import { clientIp, LIMITS, rateLimit } from "@/lib/security";

export type FormState = { error?: string } | undefined;

const TOO_MANY = "Too many attempts. Please wait a few minutes and try again.";

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  company: z.string().trim().max(150).optional(),
  email: z.email("Please enter a valid email address.").max(254),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
});

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit(`signup-ip:${await clientIp()}`, LIMITS.signupPerIp))) return { error: TOO_MANY };

  const parsed = SignupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (await emailTaken(parsed.data.email)) return { error: "An account with this email already exists." };

  const userId = await createUser(parsed.data);
  await startSession(userId);
  redirect(safeNext(formData.get("next")));
}

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254),
  password: z.string().max(200),
  next: z.string().max(200).optional(),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Incorrect email or password." };
  const { email, password } = parsed.data;

  if (
    !(await rateLimit(`login-ip:${await clientIp()}`, LIMITS.loginPerIp)) ||
    !(await rateLimit(`login-email:${email}`, LIMITS.loginPerEmail))
  ) {
    return { error: TOO_MANY };
  }

  const userId = await checkCredentials(email, password);
  if (!userId) return { error: "Incorrect email or password." };

  await startSession(userId);
  redirect(safeNext(parsed.data.next));
}

export async function logout() {
  await endSession();
  redirect("/");
}
