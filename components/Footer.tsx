import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";
import RiverBand from "./RiverBand";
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
const headingClass = "text-[0.8125rem] font-medium uppercase tracking-[0.2em] text-foam";

export default function Footer() {
  return (
    <footer className="mt-auto">
      <RiverBand height="clamp(72px, 9vw, 132px)" />
      <div className="bg-navy text-white">
        <div className="wrap pb-10 pt-8 sm:pt-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Logo variant="reverse" width={208} className="h-auto w-[192px] sm:w-[208px]" />
              <ValuesLine className="mt-6 text-[0.8125rem] tracking-[0.24em] text-foam" />
              <div className="mt-8 flex flex-wrap gap-3">
                <DonateButton />
                <Link href="/get-involved" className="btn btn-outline-light">
                  Volunteer
                </Link>
              </div>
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
            <p className="text-sm text-foam">
              {site.city}, {site.state}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
