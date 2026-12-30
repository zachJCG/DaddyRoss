import Link from "next/link";
import { quiet } from "./styles";

export function Tabs({ label, items }: { label: string; items: { href: string; label: string; on: boolean }[] }) {
  return (
    <nav aria-label={label} className="-ml-1 flex flex-wrap gap-1">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.on ? "page" : undefined}
          className={`rounded-full px-3.5 py-2 text-sm font-bold leading-none ${t.on ? "bg-navy text-white" : "text-navy hover:bg-navy/5"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Previous and Next, when there's more than one page. */
export function Pager({ page, more, link }: { page: number; more: boolean; link: (page: number) => string }) {
  if (page === 1 && !more) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex justify-between gap-4">
      {page > 1 ? (
        <Link href={link(page - 1)} className={quiet}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      {more && (
        <Link href={link(page + 1)} className={quiet}>
          Next
        </Link>
      )}
    </nav>
  );
}
