"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Phase } from "@/content/catalog";

/**
 * Horizontal 5-step journey on desktop, vertical on mobile. The connecting
 * line fills teal when the timeline scrolls into view (static under
 * reduced motion, via the global rule in globals.css).
 */
export function ProcessTimeline({ phases, highlight }: { phases: Phase[]; highlight?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} className="relative grid gap-8 lg:grid-cols-5 lg:gap-6">
      {/* track (desktop) */}
      <span aria-hidden className="absolute top-5 right-[10%] left-[10%] hidden h-px bg-line-strong lg:block">
        <span
          className="block h-full origin-left bg-gradient-to-r from-accent-500 to-accent-300 shadow-[0_0_14px_rgb(var(--glow)/0.8)] transition-transform duration-[1600ms] ease-out"
          style={{ transform: `scaleX(${visible ? 1 : 0})` }}
        />
      </span>
      {/* track (mobile) */}
      <span aria-hidden className="absolute top-5 bottom-5 left-5 w-px bg-line-strong lg:hidden" />

      {phases.map((p) => {
        const active = highlight === p.id;
        return (
          <li key={p.id} className="relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
            <span
              className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border font-mono text-sm font-medium ${
                active
                  ? "border-accent-400 bg-accent-500 text-ink shadow-[0_0_24px_rgb(var(--glow-deep)/0.6)]"
                  : "border-line-strong bg-surface text-fg"
              }`}
            >
              {p.number}
            </span>
            <div className="lg:mt-5">
              <h3 className="text-lg font-medium tracking-tight text-fg">{p.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{p.summary}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-fg-muted">
                <Check size={13} aria-hidden className="text-accent-400" /> You approve: {p.gate}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
