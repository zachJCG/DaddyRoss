import { site } from "@/content/site";

/**
 * EQUALITY · TRANSPARENCY · SUSTAINABILITY in tracked caps. The dots only show
 * when the line fits on one row; on phones the words stack (centered) or wrap
 * cleanly instead of leaving a dot at the end of a line.
 */
export default function ValuesLine({ center = false, className = "" }: { center?: boolean; className?: string }) {
  return (
    <p
      className={`flex font-semibold uppercase ${
        center ? "flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-0" : "flex-wrap gap-x-[1em] gap-y-1.5 sm:gap-0"
      } ${className}`}
    >
      {site.values.map((v, i) => (
        <span key={v} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="hidden px-[0.55em] sm:inline">
              ·
            </span>
          )}
          {v}
        </span>
      ))}
    </p>
  );
}
