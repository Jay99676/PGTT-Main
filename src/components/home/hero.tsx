import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { HeroBackdrop } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";

const trust = ["NDA before you share anything", "Engineers on every project", "One team from sketch to scale"];

const journey = [
  { label: "Design & engineering", note: "CAD approved", state: "done" },
  { label: "Prototype & test", note: "Iteration 2 of 3", state: "active" },
  { label: "Manufacturing setup", note: "Supplier shortlist", state: "next" },
  { label: "Pilot & scale-up", note: "Pilot run", state: "next" },
] as const;

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-site pt-16 pb-20 md:pt-28 md:pb-32">
        <Reveal>
          <p className="kicker">Product development · Prototyping · Manufacturing setup</p>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="display mt-8 text-fg">
            From idea to a product <br className="hidden lg:block" />
            <span className="text-fade">a factory can build.</span>
          </h1>
        </Reveal>

        <div className="mt-12 grid items-end gap-14 md:mt-16 lg:grid-cols-12">
          <Reveal delay={160} className="lg:col-span-6">
            <p className="lead max-w-[540px] text-fg-muted">
              We design, engineer, prototype and test your product, then set up the manufacturing to make it. One
              accountable team, with clear phases you approve along the way.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/start-a-project" className="btn-primary h-13 px-7 text-base">
                Start a project <ArrowRight size={17} aria-hidden className="btn-arrow" />
              </Link>
              <Link href="/process" className="btn-secondary h-13 px-7 text-base">
                See how we work
              </Link>
            </div>
            <ul className="mt-12 flex flex-col gap-3 text-sm text-fg-muted sm:flex-row sm:flex-wrap sm:gap-x-7">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={15} aria-hidden className="text-accent-400" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Illustrative project tracker: a mock, not real client data. */}
          <Reveal delay={260} className="lg:col-span-5 lg:col-start-8">
            <div aria-hidden className="relative">
              <div className="absolute -inset-px rounded-[22px] bg-gradient-to-b from-accent-400/40 via-fg/5 to-transparent" />
              <div className="relative rounded-[21px] bg-surface/95 p-6 shadow-[0_40px_120px_-20px_rgb(var(--glow-deep)/0.35)] backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow text-fg-subtle">Example project</p>
                    <p className="mt-1.5 text-lg font-medium tracking-tight text-fg">Smart water bottle</p>
                  </div>
                  <span className="badge border border-accent-400/30 text-accent-400">Phase 3 of 5</span>
                </div>
                <ol className="mt-6 space-y-1">
                  {journey.map((j) => (
                    <li
                      key={j.label}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 ${j.state === "active" ? "bg-fg/[0.04] ring-1 ring-line" : ""}`}
                    >
                      {j.state === "done" && (
                        <span className="grid size-6 place-items-center rounded-full bg-accent-500 text-ink">
                          <Check size={14} />
                        </span>
                      )}
                      {j.state === "active" && <span className="pulse-dot ml-1.5 size-3 rounded-full bg-accent-400" />}
                      {j.state === "next" && <span className="ml-1 size-4 rounded-full border border-line-strong" />}
                      <span className={`flex-1 text-[15px] ${j.state === "next" ? "text-fg-subtle" : "text-fg"}`}>{j.label}</span>
                      <span className="font-mono text-xs text-fg-subtle">{j.note}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 border-t border-line pt-4">
                  <div className="flex justify-between text-xs text-fg-subtle">
                    <span>Overall progress</span>
                    <span className="font-mono">55%</span>
                  </div>
                  <div className="mt-2 h-1 rounded-full bg-fg/[0.08]">
                    <div className="h-full w-[55%] rounded-full bg-gradient-to-r from-accent-500 to-accent-300 shadow-[0_0_12px_rgb(var(--glow)/0.7)]" />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
