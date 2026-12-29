import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";
import DonateButton from "./DonateButton";
import ExternalLink from "./ExternalLink";
import NavLinks from "./NavLinks";
import MenuCloser from "./MenuCloser";
import { CloseIcon, MenuIcon } from "./icons";

const MENU_ID = "site-menu";
const HOME = { href: "/", label: "Home" };

/**
 * Sticky header. On mobile the menu is a native popover: it opens without
 * JavaScript, closes on Escape or a tap outside, and MenuCloser closes it when
 * the route changes.
 */
export default function Header() {
  return (
    <header className="site-header sticky top-0 z-50 h-[var(--header-h)] border-b border-navy/10 bg-paper/85 backdrop-blur-lg backdrop-saturate-150">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <div className="wrap flex h-full items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.name}, home`} className="min-w-0">
          <Logo width={176} alt="" className="-ml-[5px] h-auto w-[160px] max-w-full lg:-ml-1.5 lg:w-[176px]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <NavLinks items={site.nav} variant="desktop" />
          <DonateButton size="sm" arrow={false} />
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <DonateButton size="sm" arrow={false} />
          <button
            type="button"
            popoverTarget={MENU_ID}
            aria-label="Menu"
            className="menu-toggle grid size-10 place-items-center rounded-full text-[1.375rem] text-navy ring-1 ring-inset ring-navy/15 transition-colors hover:bg-navy/5"
          >
            <MenuIcon className="icon-open" />
            <CloseIcon className="icon-close" />
          </button>
          <a href="#footer-nav" className="menu-fallback btn btn-sm btn-secondary">
            Menu
          </a>
        </div>
      </div>

      <div id={MENU_ID} popover="auto" className="site-menu">
        <nav aria-label="Mobile" className="wrap flex min-h-full flex-col pb-10 pt-4">
          <NavLinks items={[HOME, ...site.nav]} variant="mobile" />
          <div className="mt-8 grid gap-3">
            <DonateButton size="lg" className="w-full" />
            <ExternalLink href={site.newsletter.subscribe} className="btn btn-lg btn-outline-light w-full">
              {site.newsletter.subscribeLabel}
            </ExternalLink>
          </div>
          <ul className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-12 text-[0.9375rem] text-mist">
            <li><Link href="/brand" className="hover:text-white">Brand kit</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
            <li><a href={`mailto:${site.email}`} className="hover:text-white">Email Ross</a></li>
          </ul>
        </nav>
      </div>
      <MenuCloser id={MENU_ID} />
    </header>
  );
}
