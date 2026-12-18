import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: "Talk to an engineer about your product." };

export default function ContactPage() {
  const c = site.contact;
  const items = [
    { icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    { icon: Phone, label: "Phone", value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    { icon: MapPin, label: "Office", value: c.address },
    ...(c.hours ? [{ icon: Clock, label: "Hours", value: c.hours }] : []),
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to an engineer" intro="Questions about a product, a process or working with us? We reply within one business day." crumbs={[{ label: "Contact" }]} />
      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((i) => (
              <li key={i.label} className="card p-6">
                <i.icon size={22} aria-hidden className="text-accent-400" />
                <p className="mt-4 text-sm text-fg-subtle">{i.label}</p>
                {i.href ? (
                  <a href={i.href} className="mt-1 block font-medium break-words text-fg hover:text-accent-300">{i.value}</a>
                ) : (
                  <p className="mt-1 font-medium text-fg">{i.value}</p>
                )}
              </li>
            ))}
          </ul>
          <div className="relative flex flex-col justify-center overflow-hidden rounded-[24px] border border-line bg-surface p-8 md:p-12">
            <div aria-hidden className="bg-glow pointer-events-none absolute inset-0" />
            <h2 className="h2 relative text-fg">Have a product in mind?</h2>
            <p className="relative mt-4 text-fg-muted">The project form helps us prepare a useful first reply, so it&apos;s the fastest way to get started.</p>
            <Link href="/start-a-project" className="btn-primary relative mt-8 self-start">
              Start a project <ArrowRight size={16} aria-hidden className="btn-arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
