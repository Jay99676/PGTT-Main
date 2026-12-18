import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/layout/logo";
import { site } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";

// Portal shell. The nav is static (prerendered); anything that reads the
// session streams in behind <Suspense>, as Cache Components requires.

const nav = [
  { href: "/portal", label: "Dashboard" },
  { href: "/start-a-project", label: "Start a project" },
  ...(site.features.aiTools
    ? [
        { href: "/portal/quote", label: "Instant quote" },
        { href: "/portal/assistant", label: "AI assistant" },
      ]
    : []),
];

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <aside className="flex flex-col border-b border-slate-200 bg-white p-4 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-r md:border-b-0 md:p-5">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          {/* Phones: log out sits next to the logo (the sidebar footer is desktop-only). */}
          <form action={logout} className="md:hidden">
            <button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600">Log out</button>
          </form>
        </div>
        <nav className="-mx-1 mt-4 flex gap-1 overflow-x-auto px-1 whitespace-nowrap md:mx-0 md:mt-8 md:flex-col md:overflow-visible md:px-0 md:whitespace-normal">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-950"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
            ← Public website
          </Link>
        </nav>
        <div className="mt-auto hidden border-t border-slate-200 pt-4 md:block">
          <Suspense fallback={<div className="h-10 animate-pulse rounded bg-slate-100" />}>
            <UserBadge />
          </Suspense>
          <form action={logout} className="mt-3">
            <button className="text-sm font-medium text-slate-500 hover:text-red-600">Log out</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}

async function UserBadge() {
  const user = await getCurrentUser();
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{user.name}</p>
      <p className="truncate text-xs text-slate-500">{user.company ?? user.email}</p>
    </div>
  );
}
