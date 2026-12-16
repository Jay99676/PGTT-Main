"use client";

import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import type { Testimonial } from "@/content/catalog";

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Large featured quote with previous/next controls. Without JavaScript every
 * quote is listed. Renders nothing while there are no (real) testimonials.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const hydrated = useHydrated();
  if (items.length === 0) return null;

  const shown = hydrated ? [items[index]] : items;
  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  return (
    <section className="section border-t border-line" aria-labelledby="testimonials-title">
      <div className="container-site">
        <p className="kicker" id="testimonials-title">What clients say</p>
        <div className="mt-12 space-y-16" aria-live="polite">
          {shown.map((t) => (
            <figure key={t.name + t.company} className="max-w-5xl">
              <Quote size={36} aria-hidden className="text-accent-400" />
              <blockquote className="mt-8 text-[clamp(1.5rem,1.1rem+1.8vw,2.75rem)] leading-[1.2] font-medium tracking-[-0.03em] text-fg">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="grid size-12 place-items-center rounded-full border border-line-strong bg-surface-2 font-medium text-fg">
                  {t.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("")}
                </span>
                <span>
                  <span className="block font-medium text-fg">{t.name}</span>
                  <span className="block text-sm text-fg-muted">
                    {t.role}, {t.company}
                    {t.country ? ` · ${t.country}` : ""}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {hydrated && items.length > 1 && (
          <div className="mt-12 flex items-center gap-6">
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="grid size-11 place-items-center rounded-full border border-line-strong text-fg transition-colors hover:border-accent-400 hover:text-accent-400">
                <ArrowLeft size={18} aria-hidden />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="grid size-11 place-items-center rounded-full border border-line-strong text-fg transition-colors hover:border-accent-400 hover:text-accent-400">
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
            <p className="font-mono text-sm text-fg-subtle">
              {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
