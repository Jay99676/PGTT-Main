// The business catalog: services, industries, process, FAQs, AI tools.
// One source of truth for the website, the header menus and (when enabled)
// the AI system prompts. Icon values are names from src/components/ui/icon.tsx.

import type { IconName } from "@/components/ui/icon";

// ---------------------------------------------------------------------------
// Process (the client journey). Services reference a phase by id.
// ---------------------------------------------------------------------------

export type Phase = {
  id: string;
  number: string;
  name: string;
  summary: string;
  activities: string[];
  deliverables: string[];
  gate: string; // what the client approves before the next phase
};

export const processPhases: Phase[] = [
  {
    id: "brief",
    number: "01",
    name: "Brief & NDA",
    summary: "We sign an NDA, understand your idea, users, constraints and budget, and agree what success looks like.",
    activities: ["NDA signed before any details are shared", "Discovery call with an engineer", "Requirements and constraints captured"],
    deliverables: ["Project brief", "Phased proposal with timeline and cost per phase"],
    gate: "Proposal and budget",
  },
  {
    id: "design",
    number: "02",
    name: "Design & engineer",
    summary: "Concepts become detailed 3D CAD designed for manufacturing from the first sketch.",
    activities: ["Concept sketches and options", "3D CAD and engineering analysis", "Design for manufacturing review"],
    deliverables: ["Concept options", "Detailed CAD and drawings", "Bill of materials draft"],
    gate: "Final design",
  },
  {
    id: "prototype",
    number: "03",
    name: "Prototype & test",
    summary: "We build working prototypes and test them against your requirements before money goes into tooling.",
    activities: ["Rapid prototypes", "Functional and user testing", "Design changes from test results"],
    deliverables: ["Working prototypes", "Test reports", "Updated design"],
    gate: "Tested prototype",
  },
  {
    id: "manufacturing",
    number: "04",
    name: "Manufacturing setup",
    summary: "We choose processes, qualify suppliers and factories, and prepare everything production needs.",
    activities: ["Process and tooling selection", "Supplier and factory sourcing", "Quality plan and documentation"],
    deliverables: ["Manufacturing package", "Supplier shortlist and quotes", "Quality inspection plan"],
    gate: "Supplier and cost per unit",
  },
  {
    id: "scale",
    number: "05",
    name: "Pilot & scale-up",
    summary: "A pilot run proves the process; then we support the move to full production volumes.",
    activities: ["Pilot production run", "First-article inspection", "Handover and production support"],
    deliverables: ["Pilot batch", "Inspection reports", "Production handover"],
    gate: "Go for full production",
  },
];

// ---------------------------------------------------------------------------
// Services, grouped the way the Services menu shows them.
// ---------------------------------------------------------------------------

export type Service = {
  slug: string;
  name: string;
  icon: IconName;
  summary: string; // one line: menu + cards
  description: string;
  deliverables: string[];
  steps: string[];
  duration: string;
  phase: Phase["id"];
};

export type ServiceGroup = {
  id: string;
  number: string;
  name: string;
  icon: IconName;
  summary: string;
  services: Service[];
};

export const serviceGroups: ServiceGroup[] = [
  {
    id: "design-engineering",
    number: "01",
    name: "Design & engineering",
    icon: "PenTool",
    summary: "Turn an idea or sketch into a detailed, manufacturable design.",
    services: [
      {
        slug: "product-design",
        name: "Product design",
        icon: "Lightbulb",
        summary: "Concepts, form and function for new products.",
        description:
          "We explore concepts with you, balancing how the product looks, works and will be made, then develop the chosen direction into a complete design.",
        deliverables: ["Concept sketches and renderings", "Chosen design direction", "Design specification"],
        steps: ["Understand users and requirements", "Explore and compare concepts", "Refine the selected concept"],
        duration: "2–6 weeks",
        phase: "design",
      },
      {
        slug: "mechanical-engineering",
        name: "Mechanical engineering & CAD",
        icon: "Cog",
        summary: "Detailed 3D CAD, drawings and engineering analysis.",
        description:
          "Our engineers turn concepts into precise 3D models and drawings, checking strength, fit, tolerances and materials along the way.",
        deliverables: ["3D CAD models", "2D manufacturing drawings", "Material and tolerance specifications"],
        steps: ["Build the 3D model", "Analyse and optimise", "Produce drawings and documentation"],
        duration: "3–8 weeks",
        phase: "design",
      },
      {
        slug: "design-for-manufacturing",
        name: "Design for manufacturing (DFM)",
        icon: "Ruler",
        summary: "Lower unit cost and fewer production problems.",
        description:
          "We review new or existing designs to make them cheaper and easier to produce: fewer parts, simpler processes and realistic tolerances.",
        deliverables: ["DFM review report", "Recommended design changes", "Estimated cost impact"],
        steps: ["Review the design and target process", "Identify cost and risk drivers", "Recommend and implement changes"],
        duration: "1–3 weeks",
        phase: "design",
      },
    ],
  },
  {
    id: "prototyping-testing",
    number: "02",
    name: "Prototyping & testing",
    icon: "FlaskConical",
    summary: "Build it, test it and prove it works before production.",
    services: [
      {
        slug: "rapid-prototyping",
        name: "Rapid prototyping",
        icon: "Boxes",
        summary: "Working prototypes you can hold, test and show.",
        description:
          "From quick looks-like models to fully functional works-like prototypes, using the right method for each stage of development.",
        deliverables: ["Looks-like and works-like prototypes", "Build notes", "Lessons for the next iteration"],
        steps: ["Choose the prototyping method", "Build and assemble", "Review with you and iterate"],
        duration: "1–4 weeks per iteration",
        phase: "prototype",
      },
      {
        slug: "testing-validation",
        name: "Testing & validation",
        icon: "Gauge",
        summary: "Functional, durability and user testing with reports.",
        description:
          "We test prototypes against your requirements (function, durability, safety and usability) and turn the results into concrete design improvements.",
        deliverables: ["Test plan", "Test reports with results", "Design improvement list"],
        steps: ["Define test criteria", "Run the tests", "Report and fix issues"],
        duration: "1–4 weeks",
        phase: "prototype",
      },
      {
        slug: "compliance-certification",
        name: "Compliance & certification support",
        icon: "ShieldCheck",
        summary: "Prepare your product for the standards it must meet.",
        description:
          "We identify the standards and certifications that apply to your product and market, design to meet them, and prepare documentation for test labs.",
        deliverables: ["Applicable standards list", "Pre-compliance checks", "Documentation for certification labs"],
        steps: ["Identify requirements", "Design and pre-test for compliance", "Support the certification process"],
        duration: "Depends on standard",
        phase: "prototype",
      },
    ],
  },
  {
    id: "manufacturing-setup",
    number: "03",
    name: "Manufacturing setup & scale-up",
    icon: "Factory",
    summary: "Get from a proven prototype to reliable production.",
    services: [
      {
        slug: "process-development",
        name: "Process development",
        icon: "Settings2",
        summary: "Choose the right processes, tooling and equipment.",
        description:
          "We select and develop the manufacturing processes, tooling and equipment that fit your volumes, quality targets and budget.",
        deliverables: ["Process plan", "Tooling and equipment specification", "Cost-per-unit model"],
        steps: ["Compare process options", "Specify tooling and equipment", "Validate the process"],
        duration: "2–8 weeks",
        phase: "manufacturing",
      },
      {
        slug: "supplier-sourcing",
        name: "Supplier & factory sourcing",
        icon: "Handshake",
        summary: "Find, assess and onboard the right manufacturers.",
        description:
          "We find suitable suppliers and factories, compare quotes, assess their capability and quality, and help you onboard the right partner.",
        deliverables: ["Supplier shortlist", "Quote comparison", "Supplier assessment reports"],
        steps: ["Define requirements and volumes", "Request and compare quotes", "Assess and select partners"],
        duration: "2–6 weeks",
        phase: "manufacturing",
      },
      {
        slug: "pilot-production",
        name: "Pilot production & scale-up",
        icon: "Rocket",
        summary: "Prove production with a pilot run, then scale.",
        description:
          "We run and inspect a pilot batch, fix what the first run reveals, and support the ramp-up to full production volumes.",
        deliverables: ["Pilot batch", "First-article inspection report", "Production handover package"],
        steps: ["Plan the pilot run", "Produce and inspect", "Ramp up to volume"],
        duration: "2–6 weeks",
        phase: "scale",
      },
    ],
  },
];

export const services: Service[] = serviceGroups.flatMap((g) => g.services);

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

export function getServiceGroup(slug: string) {
  return serviceGroups.find((g) => g.services.some((s) => s.slug === slug));
}

export function getPhase(id: string) {
  return processPhases.find((p) => p.id === id);
}

// ---------------------------------------------------------------------------
// Industries
// ---------------------------------------------------------------------------

export type Industry = {
  slug: string;
  name: string;
  icon: IconName;
  blurb: string;
  challenges: string[];
  examples: string[];
  services: Service["slug"][];
};

export const industries: Industry[] = [
  {
    slug: "consumer-products",
    name: "Consumer products",
    icon: "ShoppingBag",
    blurb: "Everyday products that must look good, feel right and hit a price.",
    challenges: ["Tight unit-cost targets", "Appearance and finish expectations", "Short time to market"],
    examples: ["Household devices", "Personal care products", "Sports and outdoor gear"],
    services: ["product-design", "design-for-manufacturing", "rapid-prototyping", "supplier-sourcing"],
  },
  {
    slug: "industrial-equipment",
    name: "Industrial equipment",
    icon: "Wrench",
    blurb: "Machines, tools and components built for demanding use.",
    challenges: ["Durability under heavy use", "Safety requirements", "Low-volume, high-mix production"],
    examples: ["Machine components", "Tools and fixtures", "Enclosures and guards"],
    services: ["mechanical-engineering", "testing-validation", "process-development", "pilot-production"],
  },
  {
    slug: "medical-healthcare",
    name: "Medical & healthcare devices",
    icon: "HeartPulse",
    blurb: "Devices where safety, reliability and documentation matter most.",
    challenges: ["Regulatory requirements", "Traceability and documentation", "Usability and safety"],
    examples: ["Diagnostic device housings", "Assistive products", "Hygiene and care products"],
    services: ["product-design", "testing-validation", "compliance-certification", "supplier-sourcing"],
  },
  {
    slug: "automotive-mobility",
    name: "Automotive & mobility",
    icon: "Car",
    blurb: "Components and accessories for vehicles and mobility products.",
    challenges: ["Vibration and environmental loads", "Strict quality standards", "Supplier qualification"],
    examples: ["Brackets and mounts", "Accessories", "E-mobility components"],
    services: ["mechanical-engineering", "testing-validation", "process-development", "supplier-sourcing"],
  },
  {
    slug: "electronics-iot",
    name: "Electronics & IoT",
    icon: "Cpu",
    blurb: "Enclosures and mechanical design for connected devices.",
    challenges: ["Heat, sealing and assembly", "Fitting electronics in tight spaces", "Certification for markets"],
    examples: ["Device enclosures", "Wearable housings", "Sensor products"],
    services: ["product-design", "rapid-prototyping", "compliance-certification", "pilot-production"],
  },
  {
    slug: "energy-sustainability",
    name: "Energy & sustainability",
    icon: "Leaf",
    blurb: "Products for clean energy and lower environmental impact.",
    challenges: ["Outdoor durability", "Sustainable materials", "Scaling new technologies"],
    examples: ["Solar and battery accessories", "Recyclable product redesigns", "Water and energy-saving devices"],
    services: ["design-for-manufacturing", "testing-validation", "process-development", "pilot-production"],
  },
];

export function getIndustry(slug: string) {
  return industries.find((i) => i.slug === slug);
}

// ---------------------------------------------------------------------------
// AI tools: owner hasn't decided what to build yet, so the site shows one
// general "Coming soon" message. Don't name or promise specific features.
// ---------------------------------------------------------------------------

export const aiComingSoon = {
  name: "AI tools",
  icon: "Sparkles" as IconName,
  title: "AI tools are coming soon",
  summary: "We're building AI tools to make product development faster and simpler. Join the list to hear first.",
};

// ---------------------------------------------------------------------------
// Homepage content
// ---------------------------------------------------------------------------

export const whyUs: { title: string; body: string; icon: IconName }[] = [
  { title: "Confidential by default", body: "We sign an NDA before you share details, and your design and IP stay yours.", icon: "Lock" },
  { title: "Designed for manufacturing from day one", body: "Every design decision considers how it will be made, so there are no surprises at the factory.", icon: "Factory" },
  { title: "One accountable team", body: "The same engineers take your product from sketch to production: no hand-offs between agencies.", icon: "Users" },
  { title: "Clear milestones and pricing", body: "Each phase has a fixed scope, cost and approval gate, so you're always in control.", icon: "Target" },
];

export const faqs: { q: string; a: string }[] = [
  { q: "Do you sign an NDA?", a: "Yes. We sign an NDA before you share any details of your product." },
  { q: "Who owns the designs and IP?", a: "You do. All designs, drawings and documentation we create for your project belong to you once the phase is paid." },
  { q: "How long does a project take?", a: "It depends on complexity. Simple products can reach a tested prototype in a few weeks; complex products take several months. We give you a timeline per phase in the proposal." },
  { q: "How is a project priced?", a: "We price each phase separately, with a clear scope. You approve each phase before it starts, so you never commit to the whole project up front." },
  { q: "Do you work with startups and small companies?", a: "Yes. We work with startups, inventors and established manufacturers. Phased projects make it easy to start small." },
  { q: "Can you help if I already have a design or prototype?", a: "Yes. Many clients join at the prototyping or manufacturing-setup stage. We review what you have and pick up from there." },
];

// Add real case studies here; the homepage section stays hidden while empty.
export const caseStudies: { title: string; industry: string; result: string; href?: string }[] = [];

// ---------------------------------------------------------------------------
// Testimonials: REAL quotes only, with the client's written permission.
// The section stays hidden on the site while this list is empty.
// Example entry (do not publish invented quotes):
//   { quote: "…", name: "Jane Doe", role: "Head of Product", company: "Acme GmbH", country: "Germany" },
// ---------------------------------------------------------------------------

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  country?: string;
};

export const testimonials: Testimonial[] = [];
