import { site } from "@/content/site";

export type Post = {
  title: string;
  url: string;
  date: string; // ISO
  summary: string;
  series: "Across from Ross" | "Round-Up" | "Newsletter";
  image?: string;
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(s: string) {
  return s
    .replace(/^<!\[CDATA\[|\]\]>$/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .trim();
}

function tag(xml: string, name: string) {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
}

function seriesOf(title: string): Post["series"] {
  if (/^across from ross/i.test(title)) return "Across from Ross";
  if (/round-?up/i.test(title)) return "Round-Up";
  return "Newsletter";
}

export function parseFeed(xml: string): Post[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return items
    .map((it) => {
      const title = tag(it, "title").replace(/ - /, " — ");
      const url = tag(it, "link");
      const pub = tag(it, "pubDate");
      const image = it.match(/<enclosure[^>]*url="([^"]+)"/)?.[1];
      return {
        title,
        url,
        date: pub ? new Date(pub).toISOString() : "",
        summary: tag(it, "description"),
        series: seriesOf(title),
        image: image ? decode(image) : undefined,
      } satisfies Post;
    })
    .filter((p) => p.title && /^https:\/\/rossmunroefalls\.substack\.com\//.test(p.url));
}

/** Latest newsletter posts. Revalidates hourly; falls back to pinned posts if Substack is unreachable. */
export async function getPosts(limit = 20): Promise<Post[]> {
  try {
    const res = await fetch(site.newsletter.feed, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const posts = parseFeed(await res.text());
    if (!posts.length) throw new Error("empty feed");
    return posts.slice(0, limit);
  } catch {
    return (site.newsletter.pinned as Post[]).slice(0, limit);
  }
}

export const formatDate = (iso: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" })
    : "";
