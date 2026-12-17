import { formatDate, type Post } from "@/lib/substack";

export default function PostList({ posts, compact = false }: { posts: Post[]; compact?: boolean }) {
  return (
    <ul className={`grid gap-5 ${compact ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {posts.map((p) => (
        <li key={p.url}>
          <a href={p.url} className="card group flex h-full flex-col !p-0 overflow-hidden transition hover:-translate-y-0.5">
            {p.image && !compact && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" width={600} height={315} loading="lazy" className="aspect-[1.91/1] w-full bg-foam object-cover" />
            )}
            <span className="flex flex-1 flex-col p-6">
              <span className="text-sm font-medium uppercase tracking-[0.18em] text-river">{p.series}</span>
              <span className="mt-2 text-xl font-bold leading-snug group-hover:text-river">{p.title}</span>
              {p.summary && <span className="mt-2 text-base text-slate">{p.summary}</span>}
              <span className="mt-auto pt-4 text-sm text-slate">
                <time dateTime={p.date}>{formatDate(p.date)}</time> · Read on Substack
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
