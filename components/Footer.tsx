import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";
import WaveBand from "./WaveBand";
import Disclaimer from "./Disclaimer";
import DonateButton from "./DonateButton";
import ExternalLink from "./ExternalLink";
import ValuesLine from "./ValuesLine";

const columns = [
  {
    title: "Campaign",
    links: [{ href: "/", label: "Home" }, ...site.nav, { href: "/news", label: "Newsletter" }],
  },
  {
    title: "Support",
    links: [
      { href: "/donate", label: "Donate" },
      { href: "/get-involved", label: "Volunteer" },
      { href: "/get-involved?type=yard-sign", label: "Get a yard sign" },
      { href: "/get-involved?type=host", label: "Host a meet-and-greet" },
    ],
  },
];

const linkClass = "text-white/85 transition-colors hover:text-white";
const headingClass = "text-[0.8125rem] font-semibold uppercase tracking-[0.1em] text-mist";

export default function Footer() {
  return (
    <footer className="mt-auto">
      {/* Like the yard sign: the lockup on teal, then the wave, then navy. */}
      <div className="bg-teal">
        <div className="wrap flex flex-col gap-8 pb-6 pt-14 sm:flex-row sm:items-end sm:justify-between sm:pb-4 sm:pt-16">
          <Logo variant="reverse" width={240} className="h-auto w-[200px] sm:w-[240px]" />
          <div className="flex flex-wrap gap-3">
            <DonateButton />
            <Link href="/get-involved" className="btn btn-primary">
              Volunteer
            </Link>
          </div>
        </div>
      </div>
      <WaveBand height="clamp(64px, 8vw, 120px)" above="var(--color-teal)" />
      <div className="bg-navy text-white">
        <div className="wrap pb-10 pt-8 sm:pt-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ValuesLine className="text-[0.8125rem] tracking-[0.12em] text-mist" />
            </div>

            <nav id="footer-nav" aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              {columns.map((c) => (
                <div key={c.title}>
                  <h2 className={headingClass}>{c.title}</h2>
                  <ul className="mt-4 grid gap-2.5 text-[0.9375rem]">
                    {c.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={linkClass}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 sm:col-span-1">
                <h2 className={headingClass}>Contact</h2>
                <ul className="mt-4 grid gap-2.5 text-[0.9375rem]">
                  <li>
                    <a href={`mailto:${site.email}`} className={linkClass}>
                      {site.email.replace(/@.*/, "")}@<wbr />
                      {site.email.replace(/.*@/, "")}
                    </a>
                  </li>
                  <li>
                    <ExternalLink href={site.newsletter.url} className={`inline-flex items-center gap-1 ${linkClass}`}>
                      Newsletter on Substack
                    </ExternalLink>
                  </li>
                  <li>
                    <Link href="/brand" className={linkClass}>
                      Brand kit
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className={linkClass}>
                      Privacy
                    </Link>
                  </li>
                </ul>
              </div>
            </nav>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Disclaimer />
            <p className="text-sm text-mist">
              {site.city}, {site.state}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
