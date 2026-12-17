import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";

/** Sticky header. The mobile menu uses <details>, so it works without JavaScript. */
export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-navy/5 bg-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.name} — home`} className="shrink-0">
          <Logo width={168} alt={site.name} className="h-auto w-[160px] sm:w-[176px]" />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-[0.95rem] font-medium uppercase tracking-[0.14em] hover:text-river">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.donateUrl} className="btn btn-donate btn-sm">Donate</a>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <a href={site.donateUrl} className="btn btn-donate btn-sm">Donate</a>
          <details className="group">
            <summary
              className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border-2 border-navy/15 [&::-webkit-details-marker]:hidden"
              aria-label="Menu"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="group-open:hidden">
                <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="hidden group-open:block">
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-navy px-6 py-10 text-white">
              <nav aria-label="Mobile">
                <ul className="flex flex-col gap-2">
                  <li><Link href="/" className="block py-3 text-3xl font-bold">Home</Link></li>
                  {site.nav.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} className="block py-3 text-3xl font-bold">{n.label}</Link>
                    </li>
                  ))}
                  <li><Link href="/donate" className="block py-3 text-3xl font-bold">Donate</Link></li>
                  <li><Link href="/brand" className="block py-3 text-xl font-medium text-foam">Brand Kit</Link></li>
                </ul>
              </nav>
              <p className="mt-10 text-sm font-medium uppercase tracking-[0.24em] text-foam">{site.valuesLine}</p>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
