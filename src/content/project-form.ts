// Options for the "Start a project" form. Shared by the form (client) and the
// server action (validation), so it must stay plain data.

export const projectCategories = [
  "Consumer product",
  "Industrial equipment",
  "Medical / healthcare device",
  "Automotive / mobility",
  "Electronics / IoT",
  "Energy / sustainability",
  "Other",
] as const;

export const projectStages = [
  { value: "idea", label: "Just an idea" },
  { value: "sketch", label: "Sketches or drawings" },
  { value: "cad", label: "3D CAD ready" },
  { value: "prototype", label: "Prototype exists" },
  { value: "production", label: "In production, needs improvement" },
] as const;

export const projectTimelines = ["As soon as possible", "1–3 months", "3–6 months", "6+ months", "Not sure yet"] as const;

export const projectBudgets = ["Prefer not to say", "Under $10k", "$10k–$50k", "$50k–$150k", "$150k+"] as const;
