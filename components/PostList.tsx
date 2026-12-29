import type { CSSProperties } from "react";
import { formatDate, type Post } from "@/lib/substack";
import { ArrowUpRight } from "./icons";

/**
 * Newsletter posts. Every link opens Substack in a new tab.
 * - "rows": compact list for the home page
 * - "grid": cards with the post image for /news
 */
export default function PostList({ posts, variant = "grid" }: { posts: Post[]; variant?: "rows" | "grid" }) {
  if (variant === "rows") {
    return (
      <ul className="border-t border-navy/15">
        {posts.map((p) => (
          <li key={p.url} className="border-b border-navy/15">
            <a
              href={p.url}
              target="_blank"
              rel="noopener"
              className="group grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-1 py-6"
            >
              <span className="text-sm text-slate">
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <span aria-hidden="true"> · </span>
                {p.series}
              </span>
              <ArrowUpRight className="nudge-up row-span-2 mt-1 text-[1.25rem] text-slate transition-colors group-hover:text-teal-ink" />
              <span className="text-[1.25rem] font-bold leading-snug tracking-[-0.01em] transition-colors group-hover:text-teal-ink">
                {p.title}
                <span className="sr-only"> (opens Substack in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <li key={p.url} data-rv="up" style={{ "--i": i % 3 } as CSSProperties}>
          <a href={p.url} target="_blank" rel="noopener" className="group flex h-full flex-col">
            <span data-rv="fill" className="block overflow-hidden rounded-2xl bg-teal/10">
              {p.image ? (
                // Substack images are remote; plain <img> keeps them off our image optimizer.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image}
                  alt=""
                  width={600}
                  height={315}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1.91/1] w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-[1.03]"
                />
              ) : (
                <span className="grid aspect-[1.91/1] place-items-center px-6 text-center text-lg font-bold text-navy">
                  {p.series}
                </span>
              )}
            </span>
            <span className="mt-5 text-sm text-slate">
              <time dateTime={p.date}>{formatDate(p.date)}</time>
              <span aria-hidden="true"> · </span>
              {p.series}
            </span>
            <span className="mt-2 text-[1.25rem] font-bold leading-snug tracking-[-0.01em] transition-colors group-hover:text-teal-ink">
              {p.title}
            </span>
            {p.summary && <span className="mt-2 text-base text-slate">{p.summary}</span>}
            <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.9375rem] font-semibold text-teal-ink">
              Read on Substack <ArrowUpRight className="nudge-up" />
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
