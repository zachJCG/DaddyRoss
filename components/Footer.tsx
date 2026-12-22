import Link from "next/link";
import { site } from "@/content/site";
import Disclaimer from "./Disclaimer";

const fallbackLinks = [{ href: "/", label: "Home" }, ...site.nav, { href: "/donate", label: "Donate" }];

/**
 * Just the legal line and copyright. The page links live in the header.
 * #footer-nav is only for old browsers without popover support: the header's
 * "Menu" link jumps here and :target reveals it.
 */
export default function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white">
      <nav id="footer-nav" aria-label="Site" className="footer-nav wrap pt-8">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          {fallbackLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-white/85 hover:text-white">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="wrap flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Disclaimer />
        <p className="text-sm text-mist">&copy; {new Date().getFullYear()} All rights reserved.</p>
      </div>
    </footer>
  );
}
