import { Plus } from "lucide-react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium tracking-tight text-fg transition-colors hover:text-accent-300 md:text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-fg-muted transition-[transform,border-color] duration-300 group-open:rotate-45 group-open:border-accent-400 group-open:text-accent-400">
              <Plus size={17} aria-hidden />
            </span>
          </summary>
          <p className="max-w-[65ch] pb-7 text-fg-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
