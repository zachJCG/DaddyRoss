import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { getPosts } from "@/lib/substack";
import Hero from "@/components/Hero";
import ValuesRow from "@/components/ValuesRow";
import DonorCircles from "@/components/DonorCircles";
import PostList from "@/components/PostList";
import Experience from "@/components/Experience";
import ExternalLink from "@/components/ExternalLink";
import ValuesLine from "@/components/ValuesLine";
import { ArrowRight } from "@/components/icons";

export const revalidate = 3600;

export default async function Home() {
  const posts = await getPosts(3);
  const { energy, councilDesk, bulldogs } = site.photos;
  const [wide, ...gallery] = site.gallery;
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

      {/* The navy band under the river: the values line, then why Ross is running. */}
      <section aria-labelledby="why" className="bg-navy text-white">
        <div className="wrap pb-20 pt-4 sm:pb-28 lg:pb-32">
          <ValuesLine center className="text-[clamp(0.8125rem,1.6vw,1.125rem)] tracking-[0.3em] text-foam" />
          <div className="mt-12 grid gap-12 border-t border-white/10 pt-14 sm:mt-14 sm:pt-16 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <h2 id="why" className="text-[0.8125rem] font-medium uppercase tracking-[0.24em] text-foam">
                {site.why.heading}
              </h2>
              <p className="mt-6 text-[clamp(1.5rem,3vw,2.25rem)] font-medium leading-[1.25] tracking-[-0.015em]">
                {site.why.lead}
              </p>
              <p className="mt-6 max-w-2xl text-white/80">{site.why.body}</p>
            </div>
            <figure className="lg:col-span-5">
              <div className="max-w-[18rem] lg:ml-auto">
                <Image
                  src={energy.src}
                  alt={energy.alt}
                  width={energy.w}
                  height={energy.h}
                  sizes="288px"
                  className="aspect-[4/5] w-full rounded-2xl bg-white/5 object-cover"
                />
                <blockquote className="mt-6 text-[1.75rem] font-bold leading-tight tracking-[-0.02em]">
                  <p>“{site.about.quote}”</p>
                </blockquote>
                <figcaption className="mt-2 text-[0.9375rem] text-foam">{site.candidate}</figcaption>
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section aria-labelledby="values" className="section">
        <div className="wrap">
          <h2 id="values" className="h2">
            What I stand for
          </h2>
          <div className="mt-12">
            <ValuesRow />
          </div>
        </div>
      </section>

      <section aria-labelledby="experience" className="section bg-white">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-16">
            <h2 id="experience" className="h2 lg:col-span-7">
              From the Park Board to Council President
            </h2>
            <p className="lead lg:col-span-5">{site.about.teaser}</p>
          </div>
          <div className="mt-14 lg:mt-20">
            <Experience />
          </div>
          <div className="mt-16 grid gap-4 sm:grid-cols-[2fr_3fr] lg:mt-20">
            <Image
              src={councilDesk.src}
              alt={councilDesk.alt}
              width={councilDesk.w}
              height={councilDesk.h}
              sizes="(min-width: 640px) 40vw, 100vw"
              className="aspect-[4/5] w-full rounded-2xl bg-paper object-cover sm:aspect-auto sm:h-[28rem] lg:h-[34rem]"
              style={{ objectPosition: councilDesk.position }}
            />
            <Image
              src={bulldogs.src}
              alt={bulldogs.alt}
              width={bulldogs.w}
              height={bulldogs.h}
              sizes="(min-width: 640px) 60vw, 100vw"
              className="aspect-[4/3] w-full rounded-2xl bg-paper object-cover sm:aspect-auto sm:h-[28rem] lg:h-[34rem]"
            />
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-primary">
              More about Ross <ArrowRight className="nudge" />
            </Link>
            <ExternalLink href={site.about.recordSource.url} className="btn btn-secondary">
              Read: {site.about.recordSource.subtitle}
            </ExternalLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="community" className="section">
        <div className="wrap">
          <h2 id="community" className="h2">
            Out in the community
          </h2>
          <div className="mt-12 grid gap-x-4 gap-y-8 md:grid-cols-12">
            <figure className="md:col-span-12">
              <Image
                src={wide.src}
                alt={wide.alt}
                width={wide.w}
                height={wide.h}
                sizes="(min-width: 1216px) 1136px, 100vw"
                className="aspect-[2/1] w-full rounded-2xl bg-foam/40 object-cover md:aspect-[21/9]"
              />
              <figcaption className="mt-3 text-[0.9375rem] text-slate">{wide.caption}</figcaption>
            </figure>
            {gallery.map((g, i) => (
              <figure key={g.src} className={i === 0 ? "md:col-span-5" : "md:col-span-4"}>
                <Image
                  src={g.src}
                  alt={g.alt}
                  width={g.w}
                  height={g.h}
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className={`w-full rounded-2xl bg-foam/40 object-cover md:aspect-auto md:h-[22rem] ${
                    g.w > g.h ? "aspect-[4/3]" : "aspect-[4/5]"
                  }`}
                  style={{ objectPosition: g.position }}
                />
                <figcaption className="mt-3 text-[0.9375rem] text-slate">{g.caption}</figcaption>
              </figure>
            ))}
            <div className="flex flex-col justify-between gap-10 rounded-2xl bg-navy p-7 text-white md:col-span-3 md:h-[22rem]">
              <p className="text-[1.625rem] font-bold leading-tight tracking-[-0.02em]">
                Want Ross at your event or on your block?
              </p>
              <Link
                href="/get-involved?type=host"
                className="inline-flex items-center gap-2 self-start font-medium text-foam transition-colors hover:text-white"
              >
                Host a meet-and-greet <ArrowRight className="nudge" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="give" className="section bg-navy text-white">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-16">
            <h2 id="give" className="h2 lg:col-span-6">
              Join a donor circle
            </h2>
            <p className="text-lg text-foam lg:col-span-6">{site.donate.pitch}</p>
          </div>
          <div className="mt-12">
            <DonorCircles />
          </div>
          <p className="mt-6 text-sm text-foam">Contributions are processed securely by ActBlue, in a new tab.</p>
        </div>
      </section>

      <section aria-labelledby="news" className="section bg-white">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="news" className="h2">
              {site.newsletter.name}
            </h2>
            <p className="lead mt-5">{site.newsletter.blurb}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ExternalLink href={site.newsletter.subscribe} className="btn btn-primary">
                Subscribe
              </ExternalLink>
              <Link href="/news" className="btn btn-secondary">
                All posts
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <PostList posts={posts} variant="rows" />
          </div>
        </div>
      </section>

      <section aria-labelledby="help" className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="help" className="h2">
              Get involved
            </h2>
            <p className="lead mt-5">{site.getInvolved.intro}</p>
          </div>
          <ul className="border-t border-navy/15 lg:col-span-7">
            {site.getInvolved.actions.map((a) => (
              <li key={a.type} className="border-b border-navy/15">
                <Link
                  href={`/get-involved?type=${a.type}`}
                  className="group flex items-center justify-between gap-6 py-6 sm:py-7"
                >
                  <span>
                    <span className="block text-[1.375rem] font-bold leading-tight tracking-[-0.015em] transition-colors group-hover:text-river sm:text-2xl">
                      {a.title}
                    </span>
                    <span className="mt-1.5 block text-base text-slate">{a.text}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-full text-[1.125rem] ring-1 ring-inset ring-navy/15 transition-colors group-hover:bg-navy group-hover:text-white group-hover:ring-navy"
                  >
                    <ArrowRight className="nudge" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
