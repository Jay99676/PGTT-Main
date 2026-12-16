import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";

/**
 * `site.logo` has a transparent background, so it sits on any theme.
 * `onSite` uses the public site's theme tokens; without it (portal/admin) the
 * name is navy.
 */
export function Logo({ onSite = false }: { onSite?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${site.name} home`}>
      <Image src={site.logo} alt="" width={40} height={40} priority className="size-10" />
      <span className={`text-lg font-medium tracking-[-0.03em] sm:text-xl ${onSite ? "text-fg" : "text-navy-950"}`}>
        {site.name}
      </span>
    </Link>
  );
}
