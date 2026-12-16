"use client";

import { useActionState } from "react";
import { joinToolWaitlist } from "@/app/actions/waitlist";

export function WaitlistForm({ tool, withCompany = false }: { tool: string; withCompany?: boolean }) {
  const [state, action, pending] = useActionState(joinToolWaitlist, undefined);

  if (state?.ok) {
    return (
      <p role="status" className="rounded-xl border border-accent-400/30 bg-accent-500/10 px-4 py-3 text-[15px] font-medium text-fg">
        ✓ {state.ok}
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="tool" value={tool} />
      <div aria-hidden className="hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`wl-email-${tool}`} className="sr-only">Work email</label>
        <input
          id={`wl-email-${tool}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          className="input h-12 flex-1 rounded-full px-5"
        />
        {withCompany && (
          <>
            <label htmlFor={`wl-company-${tool}`} className="sr-only">Company (optional)</label>
            <input id={`wl-company-${tool}`} name="company" autoComplete="organization" placeholder="Company (optional)" className="input h-12 flex-1 rounded-full px-5" />
          </>
        )}
        <button className="btn-primary h-12" disabled={pending}>
          {pending ? "Adding…" : "Notify me"}
        </button>
      </div>
      {state?.error && <p role="alert" className="alert-error">{state.error}</p>}
      <p className="text-xs text-fg-subtle">We&apos;ll email you once, when it launches. No spam.</p>
    </form>
  );
}
