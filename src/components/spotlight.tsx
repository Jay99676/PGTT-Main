"use client";

import type { ReactNode } from "react";

/**
 * Wrap a group of `.spotlight` cards: a soft teal glow follows the cursor
 * inside whichever card it is over. One listener for the whole group.
 */
export function SpotlightGroup({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={className}
      onPointerMove={(e) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>(".spotlight");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--x", `${e.clientX - r.left}px`);
        card.style.setProperty("--y", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}
