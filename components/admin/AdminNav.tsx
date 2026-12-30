"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "home" },
  { href: "/admin/contacts", label: "Contacts", icon: "people" },
  { href: "/admin/donations", label: "Donations", icon: "gift" },
  { href: "/admin/board", label: "Board", icon: "board" },
  { href: "/admin/import", label: "Import", icon: "upload" },
];

/** Down the side on a computer, along the bottom on a phone. */
export default function AdminNav({ variant }: { variant: "side" | "bottom" }) {
  const path = usePathname();
  const side = variant === "side";
  return (
    <ul className={side ? "grid gap-1" : "grid grid-cols-5"}>
      {items.map((n) => {
        const current = n.href === "/admin" ? path === n.href : path.startsWith(n.href);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={current ? "page" : undefined}
              className={
                side
                  ? `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] font-semibold ${current ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white"}`
                  : `grid justify-items-center gap-1 pb-1.5 pt-2 text-[0.6875rem] font-semibold leading-none ${current ? "text-white" : "text-white/70"}`
              }
            >
              <Icon name={n.icon} className={current ? "text-teal" : undefined} />
              {n.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
