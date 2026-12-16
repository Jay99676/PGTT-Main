import Link from "next/link";

export function CategoryChips({ categories, active }: { categories: { slug: string; name: string }[]; active?: string }) {
  if (categories.length < 2) return null;
  const chip = (on: boolean) =>
    `inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors ${
      on ? "border-accent-400 bg-accent-500/10 text-fg" : "border-line-strong text-fg-muted hover:border-fg-subtle hover:text-fg"
    }`;
  return (
    <nav aria-label="Categories" className="flex flex-wrap gap-2">
      <Link href="/insights" className={chip(!active)} aria-current={!active ? "page" : undefined}>All</Link>
      {categories.map((c) => (
        <Link key={c.slug} href={`/insights/category/${c.slug}`} className={chip(active === c.slug)} aria-current={active === c.slug ? "page" : undefined}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
