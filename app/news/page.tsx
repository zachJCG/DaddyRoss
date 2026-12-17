import type { Metadata } from "next";
import { site } from "@/content/site";
import { getPosts } from "@/lib/substack";
import PageHeader from "@/components/PageHeader";
import PostList from "@/components/PostList";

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
      <PageHeader label="Newsletter" title={site.newsletter.name} lead={site.newsletter.blurb} />
      <section className="section bg-paper">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <a href={site.newsletter.subscribe} className="btn btn-navy">Subscribe on Substack</a>
            <a href={pinned.url} className="btn btn-outline-navy">Read: {pinned.subtitle}</a>
          </div>
          <PostList posts={posts} />
          <p className="mt-10 text-base text-slate">
            Posts update automatically from{" "}
            <a href={site.newsletter.url} className="font-medium text-river underline underline-offset-2">rossmunroefalls.substack.com</a>.
          </p>
        </div>
      </section>
    </>
  );
}
