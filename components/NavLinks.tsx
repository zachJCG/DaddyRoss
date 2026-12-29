"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "./icons";

type Item = { href: string; label: string };

export default function NavLinks({ items, variant }: { items: Item[]; variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  if (variant === "desktop") {
    return (
      <ul className="flex items-center gap-7">
        {items.map((n) => (
          <li key={n.href}>
            <Link href={n.href} className="nav-link" aria-current={isCurrent(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="border-t border-white/10">
      {items.map((n, i) => {
        const current = isCurrent(n.href);
        return (
          <li key={n.href} style={{ "--i": i } as CSSProperties} className="border-b border-white/10">
            <Link
              href={n.href}
              aria-current={current ? "page" : undefined}
              className="group flex items-center justify-between gap-4 py-4 text-[1.75rem] font-bold leading-tight tracking-[-0.01em]"
            >
              <span className="flex items-center gap-3">
                {n.label}
                {current && <span aria-hidden="true" className="size-2 rounded-full bg-teal" />}
              </span>
              <ArrowRight className="nudge text-[1.25rem] text-mist" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
