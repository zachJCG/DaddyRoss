import type { Metadata } from "next";
import { site } from "@/content/site";
import { getPosts } from "@/lib/substack";
import PageHeader from "@/components/PageHeader";
import PostList from "@/components/PostList";
import ExternalLink from "@/components/ExternalLink";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Newsletter",
  description: "Across from Ross and Ross's Round-Up: council meeting recaps and monthly letters from Ross Widenor.",
};

export default async function News() {
  const posts = await getPosts(20);
  const pinned = site.about.recordSource;
  return (
    <>
      <PageHeader label="Newsletter" title={site.newsletter.name} lead={site.newsletter.blurb}>
        <div className="mt-10 flex flex-wrap gap-3">
          <ExternalLink href={site.newsletter.subscribe} className="btn btn-primary">
            {site.newsletter.subscribeLabel}
          </ExternalLink>
          <ExternalLink href={pinned.url} className="btn btn-secondary h-auto min-h-12 max-w-full py-3 whitespace-normal">
            Read: {pinned.subtitle}
          </ExternalLink>
        </div>
      </PageHeader>
      <section aria-label="Latest posts" className="section">
        <div className="wrap">
          <PostList posts={posts} />
          <p className="mt-16 text-base text-slate">
            Posts update automatically from{" "}
            <ExternalLink href={site.newsletter.url} arrow={false} className="link">
              rossmunroefalls.substack.com
            </ExternalLink>
            .
          </p>
        </div>
      </section>
    </>
  );
}
