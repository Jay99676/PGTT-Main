// Header + footer navigation, derived from the catalog so menus never drift
// from the actual pages.
import type { IconName } from "@/components/ui/icon";
import { aiComingSoon, industries, serviceGroups } from "@/content/catalog";

export type NavLink = { href: string; label: string; description?: string; icon?: IconName; badge?: string };
export type NavGroup = { title?: string; links: NavLink[] };
export type NavMenu = {
  id: string;
  label: string;
  pill?: string;
  layout: "columns" | "grid" | "cards";
  groups: NavGroup[];
  viewAll?: NavLink;
  promo?: { title: string; body: string; href: string; cta: string };
};

const baseMenus: NavMenu[] = [
  {
    id: "services",
    label: "Services",
    layout: "columns",
    groups: serviceGroups.map((g) => ({
      title: g.name,
      links: g.services.map((s) => ({
        href: `/services/${s.slug}`,
        label: s.name,
        description: s.summary,
        icon: s.icon,
      })),
    })),
    viewAll: { href: "/services", label: "View all services" },
    promo: {
      title: "From idea to production in 5 phases",
      body: "See how each phase works and what you approve before the next one starts.",
      href: "/process",
      cta: "See our process",
    },
  },
  {
    id: "industries",
    label: "Industries",
    layout: "grid",
    groups: [
      {
        links: industries.map((i) => ({
          href: `/industries/${i.slug}`,
          label: i.name,
          description: i.blurb,
          icon: i.icon,
        })),
      },
    ],
    viewAll: { href: "/industries", label: "View all industries" },
    promo: {
      title: "Don't see your industry?",
      body: "Our process works for most physical products. Tell us about yours.",
      href: "/contact",
      cta: "Talk to an engineer",
    },
  },
  {
    id: "ai-tools",
    label: "AI Tools",
    pill: "Soon",
    layout: "cards",
    groups: [
      {
        links: [
          {
            href: "/ai-tools",
            label: aiComingSoon.name,
            description: aiComingSoon.summary,
            icon: aiComingSoon.icon,
            badge: "Coming soon",
          },
        ],
      },
    ],
    promo: {
      title: "Get early access",
      body: "Leave your email and we'll tell you once, when our AI tools launch.",
      href: "/ai-tools",
      cta: "Join the list",
    },
  },
  {
    id: "company",
    label: "Company",
    layout: "grid",
    groups: [
      {
        links: [
          { href: "/about", label: "About us", description: "Who we are and how we think.", icon: "Users" },
          { href: "/process", label: "How we work", description: "Our 5-phase development process.", icon: "Target" },
          { href: "/case-studies", label: "Case studies", description: "Products we've helped bring to life.", icon: "Boxes" },
          { href: "/contact", label: "Contact", description: "Talk to an engineer about your project.", icon: "Handshake" },
        ],
      },
    ],
  },
];

const insightsLink: NavLink = {
  href: "/insights",
  label: "Insights",
  description: "Articles from our engineers on design and manufacturing.",
  icon: "BookOpen",
};

/**
 * Header menus. "Insights" (the blog) is added to Company only once at least
 * one post is published; the server layout passes `insights`.
 */
export function buildNavMenus({ insights }: { insights: boolean }): NavMenu[] {
  if (!insights) return baseMenus;
  return baseMenus.map((m) =>
    m.id === "company" ? { ...m, groups: [{ ...m.groups[0], links: [...m.groups[0].links, insightsLink] }] } : m,
  );
}
