import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";
import RiverBand from "./RiverBand";
import Disclaimer from "./Disclaimer";

export default function Footer() {
  return (
    <footer className="mt-auto">
      <div className="bg-teal pt-14 text-white sm:pt-20">
        <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-tight">
            A better Munroe Falls takes all of us.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={site.donateUrl} className="btn btn-donate">Donate</a>
            <Link href="/get-involved" className="btn btn-outline-white">Volunteer</Link>
          </div>
        </div>
      </div>
      <RiverBand above="var(--color-teal)" height="clamp(80px, 10vw, 140px)" />
      <div className="bg-navy pb-10 pt-6 text-white">
        <div className="wrap">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <Logo variant="reverse" width={220} className="h-auto w-[200px] sm:w-[220px]" />
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-base">
                {[...site.nav, { href: "/donate", label: "Donate" }, { href: "/brand", label: "Brand Kit" }, { href: "/privacy", label: "Privacy" }].map((n) => (
                  <li key={n.href}><Link href={n.href} className="hover:text-foam">{n.label}</Link></li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-col items-start gap-4 md:items-end">
              <a href={site.newsletter.subscribe} className="text-base text-foam underline underline-offset-2 hover:text-white">
                Subscribe to the newsletter
              </a>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t border-foam/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Disclaimer />
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-foam">{site.valuesLine}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
