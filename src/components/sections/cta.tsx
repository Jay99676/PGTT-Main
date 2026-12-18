import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroBackdrop } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { site } from "@/config/site";

/** Closing call-to-action used at the bottom of most pages. */
export function CallToAction({
  title = "Have a product idea? Let's build it.",
  body = "Tell us about your product. An engineer will reply within one business day, and we sign an NDA before you share details.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-t border-line">
      <HeroBackdrop />
      <Reveal className="container-site flex flex-col items-center py-24 text-center md:py-36">
        <h2 className="h1 max-w-4xl text-fg">{title}</h2>
        <p className="lead mt-6 max-w-2xl text-fg-muted">{body}</p>
        <div className="mt-10 flex flex-col items-center gap-5">
          <Link href="/start-a-project" className="btn-primary h-13 px-8 text-base">
            Start a project <ArrowRight size={17} aria-hidden className="btn-arrow" />
          </Link>
          <a href={`mailto:${site.contact.email}`} className="text-sm text-fg-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
            or email {site.contact.email}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
