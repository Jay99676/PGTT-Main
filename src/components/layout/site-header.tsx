"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/layout/logo";
import { buildNavMenus, type NavMenu } from "@/config/navigation";
import { site } from "@/config/site";

// Mega-menu behaviour (per NN/g + Smashing research):
// - click/tap/Enter/Space toggles; mouse hover opens after a 150 ms intent
//   delay and closes after a 300 ms grace period
// - Esc, outside click and navigation close it; Esc returns focus to the trigger
// - disclosure pattern (button + aria-expanded/aria-controls), not role="menu"

const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;

export function SiteHeader({ hasInsights = false }: { hasInsights?: boolean }) {
  const pathname = usePathname();
  const navMenus = buildNavMenus({ insights: hasInsights });
  // Open state remembers the path it was opened on, so navigating closes it
  // without a state-syncing effect.
  const [open, setOpen] = useState<{ id: string; path: string } | null>(null);
  const [mobile, setMobile] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const openId = open?.path === pathname ? open.id : null;
  const mobileOpen = mobile === pathname;

  const headerRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const show = useCallback((id: string | null) => setOpen(id ? { id, path: pathname } : null), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        show(null);
        triggerRefs.current[openId]?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) show(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openId, show]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => clearTimer, []);

  const activeMenu = navMenus.find((m) => m.id === openId);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50"
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse" || !openId) return;
        clearTimer();
        timer.current = setTimeout(() => show(null), CLOSE_DELAY);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") clearTimer();
      }}
    >
      <AnnouncementBar />

      <div
        className={`border-b transition-[background-color,border-color] duration-300 ${
          scrolled || openId || mobileOpen ? "glass border-line" : "border-transparent bg-transparent"
        }`}
      >
        <div className="container-site flex h-[72px] items-center gap-3 sm:gap-4 lg:gap-10">
          <Logo onSite />

          <nav aria-label="Main" className="hidden h-full lg:block">
            <ul className="flex h-full items-center gap-1">
              {navMenus.map((menu) => {
                const isOpen = openId === menu.id;
                return (
                  <li key={menu.id} className="h-full">
                    <button
                      ref={(el) => {
                        triggerRefs.current[menu.id] = el;
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`menu-${menu.id}`}
                      onClick={() => {
                        clearTimer();
                        show(isOpen ? null : menu.id);
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        clearTimer();
                        timer.current = setTimeout(() => show(menu.id), openId ? 0 : OPEN_DELAY);
                      }}
                      className={`relative flex h-full items-center gap-1.5 px-3 text-[15px] transition-colors ${
                        isOpen ? "text-fg" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {menu.label}
                      {menu.pill && (
                        <span className="rounded-full border border-accent-400/30 px-1.5 py-px font-mono text-[10px] font-medium tracking-wider text-accent-400 uppercase">
                          {menu.pill}
                        </span>
                      )}
                      <ChevronDown
                        size={16}
                        strokeWidth={2}
                        aria-hidden
                        className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      />
                      <span
                        aria-hidden
                        className={`absolute inset-x-3 -bottom-px h-px bg-accent-400 shadow-[0_0_12px_rgb(var(--glow)/0.8)] transition-opacity ${
                          isOpen ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-4">
            {site.features.clientAccounts && (
              <Link href="/login" className="hidden text-[15px] text-fg-muted transition-colors hover:text-fg sm:block">
                Log in
              </Link>
            )}
            <Link href="/start-a-project" className="btn-primary h-10 px-4 sm:h-11 sm:px-5">
              <span className="sm:hidden">Start</span>
              <span className="hidden sm:inline">Start a project</span>
              <ArrowRight size={16} aria-hidden className="btn-arrow hidden sm:block" />
            </Link>
            <button
              type="button"
              className="-mr-3 grid size-12 place-items-center rounded-lg text-fg lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobile(mobileOpen ? null : pathname)}
            >
              {mobileOpen ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      {activeMenu && <MegaPanel menu={activeMenu} />}
      {mobileOpen && <MobileNav menus={navMenus} onNavigate={() => setMobile(null)} />}
    </header>
  );
}

function AnnouncementBar() {
  const a = site.announcement;
  return (
    <div className="border-b border-line bg-bg px-5 py-2 text-center text-[13px] text-fg-muted">
      <span className="mr-2 inline-block size-1.5 rounded-full bg-accent-400 align-middle shadow-[0_0_8px_rgb(var(--glow))]" aria-hidden />
      {a.text}{" "}
      <Link href={a.href} className="font-medium text-fg underline decoration-accent-400/60 underline-offset-4 hover:decoration-accent-400">
        {a.linkText} →
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Desktop mega panel
// ---------------------------------------------------------------------------

function MegaPanel({ menu }: { menu: NavMenu }) {
  return (
    <div
      id={`menu-${menu.id}`}
      className="animate-menu-in glass absolute inset-x-0 top-full hidden border-b border-line shadow-[var(--menu-shadow)] lg:block"
    >
      <div className="container-site grid grid-cols-12 gap-8 py-8">
        <div className={menu.promo ? "col-span-8" : "col-span-12"}>
          {menu.layout === "columns" && (
            <div className="grid grid-cols-3 gap-6">
              {menu.groups.map((group) => (
                <div key={group.title}>
                  <p className="eyebrow mb-3 px-3 text-fg-subtle">{group.title}</p>
                  <ul className="space-y-1">
                    {group.links.map((l) => (
                      <li key={l.href}>
                        <PanelLink link={l} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {menu.layout === "grid" && (
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {menu.groups[0].links.map((l) => (
                <li key={l.href}>
                  <PanelLink link={l} />
                </li>
              ))}
            </ul>
          )}

          {menu.layout === "cards" && (
            <ul className="grid grid-cols-2 gap-6">
              {menu.groups[0].links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group flex h-full gap-4 rounded-2xl border border-line p-5 transition hover:border-line-strong hover:bg-fg/[0.03]"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent-400">
                      {l.icon && <Icon name={l.icon} size={22} />}
                    </span>
                    <span>
                      <span className="flex items-center gap-2">
                        <span className="text-lg font-medium tracking-tight text-fg">{l.label}</span>
                        {l.badge && <span className="badge border border-accent-400/30 text-accent-400">{l.badge}</span>}
                      </span>
                      <span className="mt-1 block text-sm text-fg-muted">{l.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {menu.viewAll && (
            <Link href={menu.viewAll.href} className="link mt-6 inline-flex items-center gap-1.5 px-3 text-sm">
              {menu.viewAll.label} <ArrowRight size={15} aria-hidden className="btn-arrow" />
            </Link>
          )}
        </div>

        {menu.promo && (
          <Link
            href={menu.promo.href}
            className="group relative col-span-4 flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface-2 p-6 text-fg transition hover:border-line-strong"
          >
            <span aria-hidden className="bg-glow pointer-events-none absolute inset-0 opacity-70" />
            <span className="relative">
              <span className="text-xl font-medium tracking-tight">{menu.promo.title}</span>
              <span className="mt-2 block text-sm text-fg-muted">{menu.promo.body}</span>
            </span>
            <span className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent-400">
              {menu.promo.cta} <ArrowRight size={15} aria-hidden className="btn-arrow" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

function PanelLink({ link }: { link: NavMenu["groups"][number]["links"][number] }) {
  return (
    <Link href={link.href} className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-fg/[0.04]">
      {link.icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-fg-muted transition-colors group-hover:text-accent-400">
          <Icon name={link.icon} />
        </span>
      )}
      <span>
        <span className="block text-[15px] font-medium text-fg">{link.label}</span>
        {link.description && <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{link.description}</span>}
      </span>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Mobile navigation sheet (accordions)
// ---------------------------------------------------------------------------

function MobileNav({ menus, onNavigate }: { menus: NavMenu[]; onNavigate: () => void }) {
  return (
    <div
      id="mobile-nav"
      className="absolute inset-x-0 top-full flex h-[calc(100dvh-100%)] flex-col overflow-y-auto border-t border-line bg-bg lg:hidden"
    >
      <nav aria-label="Mobile" className="container-site flex-1 py-2" onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) onNavigate();
      }}>
        {menus.map((menu) => (
          <details key={menu.id} className="group border-b border-line">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between text-xl font-medium tracking-tight text-fg [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                {menu.label}
                {menu.pill && (
                  <span className="rounded-full border border-accent-400/30 px-1.5 py-px font-mono text-[10px] font-medium tracking-wider text-accent-400 uppercase">
                    {menu.pill}
                  </span>
                )}
              </span>
              <ChevronDown size={20} aria-hidden className="transition-transform group-open:rotate-180" />
            </summary>
            <ul className="pb-3">
              {menu.groups.flatMap((g) => [
                ...(g.title ? [{ heading: g.title }] : []),
                ...g.links,
              ]).map((l) => "heading" in l ? (
                <li key={l.heading} className="eyebrow px-2 pt-3 pb-1 text-fg-subtle">{l.heading}</li>
              ) : (
                <li key={l.href}>
                  <Link href={l.href} className="flex min-h-12 items-center gap-3 rounded-lg px-2 text-[15px] text-fg-muted hover:bg-fg/[0.04] hover:text-fg">
                    {l.icon && <Icon name={l.icon} className="text-fg-subtle" />}
                    {l.label}
                    {l.badge && <span className="badge ml-auto border border-accent-400/30 text-accent-400">Soon</span>}
                  </Link>
                </li>
              ))}
              {menu.viewAll && (
                <li>
                  <Link href={menu.viewAll.href} className="link flex min-h-12 items-center px-2 text-sm">
                    {menu.viewAll.label} →
                  </Link>
                </li>
              )}
            </ul>
          </details>
        ))}
      </nav>
      <div className="container-site sticky bottom-0 space-y-3 border-t border-line bg-bg py-4">
        <Link href="/start-a-project" onClick={onNavigate} className="btn-primary w-full">
          Start a project <ArrowRight size={16} aria-hidden />
        </Link>
        {site.features.clientAccounts && (
          <Link href="/login" onClick={onNavigate} className="btn-secondary w-full">
            Log in
          </Link>
        )}
      </div>
    </div>
  );
}
