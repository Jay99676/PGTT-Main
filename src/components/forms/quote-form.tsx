"use client";

import { useActionState, useState } from "react";
import { requestQuote } from "@/app/actions/quotes";

type ServiceOption = { slug: string; name: string; materials: string[] };

export function QuoteForm({ services, defaultService }: { services: ServiceOption[]; defaultService?: string }) {
  const [state, action, pending] = useActionState(requestQuote, undefined);
  const [serviceSlug, setServiceSlug] = useState(
    services.some((s) => s.slug === defaultService) ? defaultService! : services[0].slug,
  );
  const selected = services.find((s) => s.slug === serviceSlug)!;

  return (
    <form action={action} className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}

      <div>
        <label className="label" htmlFor="service">Service</label>
        <select
          id="service"
          name="service"
          className="input"
          value={serviceSlug}
          onChange={(e) => setServiceSlug(e.target.value)}
        >
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="material">Material</label>
          <input id="material" name="material" className="input" list="materials" placeholder="e.g. Aluminium 6061" />
          <datalist id="materials">
            {selected.materials.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="label" htmlFor="quantity">Quantity</label>
          <input id="quantity" name="quantity" type="number" min={1} defaultValue={10} className="input" required />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="details">Part description and requirements</label>
        <textarea
          id="details"
          name="details"
          rows={7}
          className="input"
          required
          minLength={20}
          placeholder="Size (mm), shape, key features, tolerances, surface finish, what the part is used for, target delivery date…"
        />
      </div>

      <button className="btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Generating your estimate… (about a minute)" : "Get AI estimate"}
      </button>
      <p className="text-xs text-slate-500">
        Estimates are preliminary and non-binding. An engineer reviews every request before a formal quote is issued.
      </p>
    </form>
  );
}
