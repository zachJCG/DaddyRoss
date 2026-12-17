import Link from "next/link";
import { site } from "@/content/site";
import { getPosts } from "@/lib/substack";
import Hero from "@/components/Hero";
import Copy from "@/components/Copy";
import ValuesRow from "@/components/ValuesRow";
import DonorCircles from "@/components/DonorCircles";
import PostList from "@/components/PostList";
import Experience from "@/components/Experience";

export const revalidate = 3600;

export default async function Home() {
  const posts = await getPosts(3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.candidate,
    jobTitle: "Candidate for Mayor",
    address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: "OH", addressCountry: "US" },
    sameAs: [site.newsletter.url],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />

      <section className="section bg-paper" aria-labelledby="meet">
        <div className="wrap">
          <p className="label">Experience</p>
          <h2 id="meet" className="h2">From the Park Board to Council President</h2>
          <p className="lead mt-5 max-w-3xl">{site.about.teaser}</p>
          <Experience />
          <figure className="mt-12 overflow-hidden rounded-[20px] bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={site.photos.community.src}
              alt={site.photos.community.alt}
              width={site.photos.community.w}
              height={site.photos.community.h}
              loading="lazy"
              className="aspect-[16/9] w-full object-cover sm:aspect-[2/1]"
            />
            <figcaption className="px-6 py-4 text-base text-slate">{site.photos.community.caption}</figcaption>
          </figure>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-outline-navy">More About Ross</Link>
            <a href={site.about.recordSource.url} className="btn btn-outline-navy">Read: {site.about.recordSource.subtitle}</a>
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="why">
        <div className="wrap max-w-3xl">
          <p className="label">For Mayor · {site.city}</p>
          <h2 id="why" className="h2">{site.why.heading}</h2>
          <Copy text={site.why.body} className="lead mt-6" />
        </div>
      </section>

      <section className="section bg-paper" aria-labelledby="values-title">
        <div className="wrap">
          <p className="label">Our Values</p>
          <h2 id="values-title" className="h2">{site.valuesLine}</h2>
          <ValuesRow />
        </div>
      </section>

      <section className="section bg-navy text-white" aria-labelledby="give">
        <div className="wrap">
          <p className="label label-light">Donate</p>
          <h2 id="give" className="h2">Join a donor circle</h2>
          <p className="mt-4 max-w-2xl text-xl text-foam">{site.donate.pitch}</p>
          <DonorCircles />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="news">
        <div className="wrap">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="label">From the Newsletter</p>
              <h2 id="news" className="h2">{site.newsletter.name}</h2>
              <p className="lead mt-4 max-w-2xl">{site.newsletter.blurb}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={site.newsletter.subscribe} className="btn btn-navy">Subscribe</a>
              <Link href="/news" className="btn btn-outline-navy">All Posts</Link>
            </div>
          </div>
          <PostList posts={posts} compact />
        </div>
      </section>

      <section className="section bg-paper" aria-labelledby="help">
        <div className="wrap">
          <p className="label">Get Involved</p>
          <h2 id="help" className="h2">Lend a hand</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="card flex flex-col items-start border-t-[6px] border-teal">
              <h3 className="text-2xl font-bold">Volunteer</h3>
              <p className="mt-2 text-slate">Knock doors, drop literature, or host neighbors for a conversation with Ross.</p>
              <Link href="/get-involved" className="btn btn-navy mt-6">Sign Up</Link>
            </div>
            <div className="card flex flex-col items-start border-t-[6px] border-river">
              <h3 className="text-2xl font-bold">Get a yard sign</h3>
              <p className="mt-2 text-slate">Show your support with a sign for any address in Munroe Falls.</p>
              <Link href="/get-involved?type=yard-sign" className="btn btn-navy mt-6">Request a Sign</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
