import type { CSSProperties, ReactNode } from "react";
import { site, donateLink } from "@/content/site";
import { ArrowUpRight } from "./icons";

/** Percent full on phones (compact row), then from sm (card). */
type Level = [phone: number, card: number];

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/**
 * One donate tile; the whole tile is the link (ActBlue, new tab).
 * Phones: a compact row (amount and name left, teal arrow right).
 * sm and up: a card (amount and arrow on top, name at the bottom).
 */
function Tile({
  href,
  label,
  title,
  sub,
  dark = false,
  level,
}: {
  href: string;
  label: string;
  title: ReactNode;
  sub: ReactNode;
  dark?: boolean;
  /** How full of water the tile is. Hovering fills it up. */
  level?: Level;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label={label}
      className={`group relative isolate grid h-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 overflow-hidden rounded-2xl p-5 transition-[background-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 sm:min-h-[11rem] sm:grid-rows-[auto_1fr_auto] sm:items-start sm:gap-y-0 sm:p-6 ${
        dark
          ? "text-white ring-1 ring-inset ring-white/25 hover:bg-white/5 hover:ring-white/60"
          : "bg-white text-navy hover:shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]"
      }`}
    >
      {level !== undefined && <span aria-hidden="true" className="water" style={{ "--lvl-sm": `${level[0]}%`, "--lvl-lg": `${level[1]}%` } as CSSProperties} />}
      <span className="col-start-1 row-start-1">{title}</span>
      <span className={`donate-dot col-start-2 row-span-2 row-start-1 grid size-10 place-items-center rounded-full text-[1.125rem] sm:row-span-1 ${dark ? "" : "ring-2 ring-white"}`}>
        <ArrowUpRight className="nudge-up" />
      </span>
      <span className="col-start-1 row-start-2 sm:col-span-2 sm:row-start-3 sm:pt-6">{sub}</span>
    </a>
  );
}

/** The bigger the gift, the higher the water. Set so the surface sits between lines of text, not across them. */
const levels: Record<number, Level> = { 100: [82, 88], 50: [38, 50], 25: [15, 31], 10: [5, 7] };

/** Donor circle tiles, each with its amount filled in on ActBlue. */
export default function DonorCircles() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {site.donorCircles.map((c, i) => (
        <li key={c.amount} data-rv="pop" style={{ "--i": i } as CSSProperties}>
          <Tile
            level={levels[c.amount] ?? [15, 31]}
            href={donateLink(c)}
            label={`Give ${usd(c.amount)} and join the ${c.name} (opens ActBlue in a new tab)`}
            title={
              <span className="block text-[2.25rem] font-black leading-none tracking-[-0.01em] sm:text-5xl">{usd(c.amount)}</span>
            }
            sub={
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-base font-semibold leading-snug sm:text-[1.0625rem]">{c.name}</span>
                {c.note && (
                  <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-semibold leading-none text-white">{c.note}</span>
                )}
              </span>
            }
          />
        </li>
      ))}
      <li data-rv="pop" style={{ "--i": site.donorCircles.length } as CSSProperties} className="sm:col-span-2 lg:col-span-2">
        <Tile
          dark
          href={donateLink()}
          label="Give another amount (opens ActBlue in a new tab)"
          title={<span className="block text-[1.75rem] font-bold leading-tight tracking-[-0.01em] sm:text-[2rem]">Other amount</span>}
          sub={<span className="text-base text-mist sm:text-[1.0625rem]">Every dollar helps.</span>}
        />
      </li>
    </ul>
  );
}
