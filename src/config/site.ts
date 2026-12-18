// Company-wide settings. Edit these values to rebrand the whole platform.
// Anything left as null / empty is hidden on the site: never invent numbers.
// Owner decision (2026-12-10): from prismglobal.in use ONLY the name, logo,
// LinkedIn, client names and contact details (email, phone, address).

export const site = {
  name: "Prism Global",
  shortName: "Prism",
  logo: "/brand/prism-mark-plum-transparent.png", // purple logo for the light ivory + violet theme (original teal: prism-mark-transparent.png)
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "From idea to a product a factory can build.",
  description:
    "Product design, engineering, prototyping and manufacturing setup for companies that need a product developed, tested and made ready for production.",
  contact: {
    email: "business@prismglobal.in",
    phone: "+91 91686 74294",
    address: "B1-67, 5th Floor, C-39A, Gami Industrial Park, TTC Industrial Area, MIDC Industrial Area, Pawne, Navi Mumbai, Maharashtra 400703",
    hours: null as string | null, // not on prismglobal.in: hidden until the owner gives office hours
  },
  social: {
    linkedin: "https://www.linkedin.com/company/prism-global-tradetech/",
  },
  announcement: {
    text: "AI tools for product development are coming soon.",
    linkText: "Get early access",
    href: "/ai-tools",
  },

  // Companies we've worked with, shown as text on the homepage. Add logo files only with permission.
  clients: ["Akruti Products", "Arjo", "Jabil", "Praan"] as string[],

  // Proof strip on the homepage. Fill in real values; items with value null are not shown.
  stats: [
    { label: "Projects delivered", value: null as string | null },
    { label: "Industries served", value: null as string | null },
    { label: "Avg. weeks to first prototype", value: null as string | null },
    { label: "Projects under NDA", value: "100%" as string | null },
  ],
  // e.g. ["ISO 9001:2015", "Member of …"]. Empty = hidden.
  certifications: [] as string[],

  features: {
    // AI tools (the built quote estimator + assistant chat). Off = one general
    // "Coming soon" page with a waitlist; the code is kept for later.
    aiTools: false,
    // Client accounts (Log in / Create an account links in the header and footer).
    // Off until the site has a real database: the pages still work at /login and
    // /signup (the owner needs them for /admin/requests), they're just not linked.
    clientAccounts: false,
  },
} as const;
