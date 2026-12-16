"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useActionState, useRef, useState, useSyncExternalStore } from "react";
import { submitProject } from "@/app/actions/projects";
import { projectBudgets, projectCategories, projectStages, projectTimelines } from "@/content/project-form";

type ServiceOption = { slug: string; name: string; group: string };
type Prefill = { name?: string; email?: string; company?: string };

const STEPS = ["Your product", "Where you are", "Your details"] as const;
const FIELD_STEP: Record<string, number> = {
  productName: 0, description: 0, category: 0,
  stage: 1, services: 1, quantity: 1, timeline: 1, budget: 1,
};

// True only after hydration: without JavaScript the form stays one long page.
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function ProjectForm({ services, prefill }: { services: ServiceOption[]; prefill?: Prefill }) {
  const [state, action, pending] = useActionState(submitProject, undefined);
  const [step, setStep] = useState(0);
  const hydrated = useHydrated();
  const steps = useRef<(HTMLFieldSetElement | null)[]>([]);

  // A server error points at a field: show the step that contains it.
  const errorStep = state?.field ? (FIELD_STEP[state.field] ?? 2) : null;
  const [seenError, setSeenError] = useState(state);
  if (state !== seenError) {
    setSeenError(state);
    if (errorStep !== null) setStep(errorStep);
  }

  const next = () => {
    const fs = steps.current[step];
    const fields = fs ? Array.from(fs.querySelectorAll<HTMLInputElement>("input, select, textarea")) : [];
    for (const f of fields) {
      if (!f.checkValidity()) {
        f.reportValidity();
        return;
      }
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    fs?.parentElement?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const show = (i: number) => !hydrated || step === i;
  const groups = Array.from(new Set(services.map((s) => s.group)));

  return (
    <form action={action} noValidate={false} className="card scroll-mt-32 p-6 md:p-10">
      {hydrated && (
        <div className="mb-10">
          <ol className="grid grid-cols-3 gap-2">
            {STEPS.map((label, i) => (
              <li key={label}>
                <div className={`h-1 rounded-full transition-colors ${i <= step ? "bg-accent-400 shadow-[0_0_10px_rgb(108_201_201/0.6)]" : "bg-fg/10"}`} />
                <p className={`mt-2 text-xs font-medium sm:text-sm ${i === step ? "text-fg" : "text-fg-subtle"}`}>
                  <span className="font-mono">0{i + 1}</span> <span className="hidden sm:inline">{label}</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="sr-only" aria-live="polite">Step {step + 1} of 3: {STEPS[step]}</p>
        </div>
      )}

      {state?.error && (
        <p role="alert" className="alert-error mb-6">{state.error}</p>
      )}

      <div aria-hidden className="hidden">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {/* Step 1 */}
      <fieldset ref={(el) => { steps.current[0] = el; }} hidden={!show(0)} className="space-y-6">
        <legend className="h3 mb-6 text-fg">Tell us about your product</legend>
        <div>
          <label className="label" htmlFor="productName">Product name or working title</label>
          <input id="productName" name="productName" className="input" required minLength={2} maxLength={120} placeholder="e.g. Smart water bottle" />
        </div>
        <div>
          <label className="label" htmlFor="description">What is it, and what problem does it solve?</label>
          <textarea id="description" name="description" rows={6} className="input" required minLength={20} maxLength={5000}
            placeholder="Who will use it, what it must do, size, any must-have features… Don't share confidential details yet; we sign an NDA first." />
        </div>
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" className="input" required defaultValue="">
            <option value="" disabled>Choose a category</option>
            {projectCategories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </fieldset>

      {/* Step 2 */}
      <fieldset ref={(el) => { steps.current[1] = el; }} hidden={!show(1)} className={`space-y-7 ${hydrated ? "" : "mt-12"}`}>
        <legend className="h3 mb-6 text-fg">Where are you today?</legend>
        <div role="radiogroup" aria-labelledby="stage-label">
          <p id="stage-label" className="label">Stage</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {projectStages.map((s, i) => (
              <label key={s.value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line-strong px-4 py-3 text-[15px] text-fg transition-colors hover:border-fg-subtle has-[:checked]:border-accent-400 has-[:checked]:bg-accent-500/10">
                <input type="radio" name="stage" value={s.value} required={i === 0} className="size-4 accent-accent-500" />
                {s.label}
              </label>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Which services might you need? <span className="font-normal text-fg-subtle">(optional)</span></p>
          <div className="grid gap-6 sm:grid-cols-3">
            {groups.map((g) => (
              <div key={g}>
                <p className="eyebrow mb-2 text-fg-subtle">{g}</p>
                {services.filter((s) => s.group === g).map((s) => (
                  <label key={s.slug} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[15px] text-fg">
                    <input type="checkbox" name="services" value={s.slug} className="size-4 accent-accent-500" />
                    {s.name}
                  </label>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="quantity">Target quantity</label>
            <input id="quantity" name="quantity" className="input" maxLength={60} placeholder="e.g. 5,000 / year" />
          </div>
          <div>
            <label className="label" htmlFor="timeline">Timeline</label>
            <select id="timeline" name="timeline" className="input" defaultValue="">
              <option value="">Select…</option>
              {projectTimelines.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="budget">Budget <span className="font-normal text-fg-subtle">(optional)</span></label>
            <select id="budget" name="budget" className="input" defaultValue="">
              <option value="">Select…</option>
              {projectBudgets.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
      </fieldset>

      {/* Step 3 */}
      <fieldset ref={(el) => { steps.current[2] = el; }} hidden={!show(2)} className={`space-y-6 ${hydrated ? "" : "mt-12"}`}>
        <legend className="h3 mb-6 text-fg">How can we reach you?</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Your name</label>
            <input id="name" name="name" className="input" required minLength={2} maxLength={100} autoComplete="name" defaultValue={prefill?.name} />
          </div>
          <div>
            <label className="label" htmlFor="company">Company <span className="font-normal text-fg-subtle">(optional)</span></label>
            <input id="company" name="company" className="input" maxLength={120} autoComplete="organization" defaultValue={prefill?.company} />
          </div>
          <div>
            <label className="label" htmlFor="email">Work email</label>
            <input id="email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" defaultValue={prefill?.email} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone <span className="font-normal text-fg-subtle">(optional)</span></label>
            <input id="phone" name="phone" type="tel" className="input" maxLength={40} autoComplete="tel" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="referenceLink">Link to sketches, files or a similar product <span className="font-normal text-fg-subtle">(optional)</span></label>
          <input id="referenceLink" name="referenceLink" type="url" className="input" maxLength={500} placeholder="https://" />
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-4 text-[15px] text-fg">
          <input type="checkbox" name="nda" className="mt-1 size-4 accent-accent-500" defaultChecked />
          <span>
            <span className="font-semibold">Send me an NDA before we discuss details</span>
            <span className="block text-sm text-fg-muted">Recommended. Your idea and IP stay yours.</span>
          </span>
        </label>
      </fieldset>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
        {hydrated && step > 0 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary">
            <ArrowLeft size={16} aria-hidden /> Back
          </button>
        ) : <span />}
        {hydrated && step < STEPS.length - 1 ? (
          <button type="button" onClick={next} className="btn-primary">
            Continue <ArrowRight size={16} aria-hidden className="btn-arrow" />
          </button>
        ) : (
          <button type="submit" className="btn-primary" disabled={pending}>
            {pending ? "Sending…" : "Send project request"} {!pending && <ArrowRight size={16} aria-hidden className="btn-arrow" />}
          </button>
        )}
      </div>
    </form>
  );
}
