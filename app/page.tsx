import Image from "next/image";
import Link from "next/link";
import { site, type Photo } from "@/content/site";
import Hero from "@/components/Hero";
import DonorCircles from "@/components/DonorCircles";
import ExternalLink from "@/components/ExternalLink";
import { ArrowRight } from "@/components/icons";

/**
 * Home, kept deliberately short: people skim, so each section carries one idea
 * and one action. Long-form copy lives on /about, /values and /news.
 */
export default function Home() {
  const { councilDesk, bulldogs } = site.photos;
  const strip: Photo[] = [site.gallery[1], site.gallery[2], bulldogs, site.photos.energy];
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

      {/* Values: three words, one line each. */}
      <section aria-label="Values" className="bg-navy text-white">
        <ul className="wrap grid gap-10 pb-20 pt-6 sm:grid-cols-3 sm:gap-8 sm:pb-24">
          {site.values.map((v) => (
            <li key={v}>
              <Link href={`/values#${v.toLowerCase()}`} className="group block">
                <span className="flex items-center gap-3 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-mist">
                  <span aria-hidden="true" className="h-px w-8 bg-teal transition-[width] duration-300 group-hover:w-12" />
                  {v}
                </span>
                <span className="mt-4 block text-[clamp(1.375rem,2.2vw,1.75rem)] font-semibold leading-[1.25] tracking-[-0.01em]">
                  {site.valueLines[v]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Proof: numbers and a face, not paragraphs. */}
      <section aria-labelledby="record" className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 id="record" className="h2">
              Already getting it done.
            </h2>
            <dl className="mt-12 grid gap-8 sm:grid-cols-3">
              {site.proof.map((p) => (
                <div key={p.label} className="border-t-2 border-teal pt-5">
                  <dt className="sr-only">{p.label}</dt>
                  <dd className="text-[clamp(2.75rem,5vw,3.75rem)] font-black leading-none tracking-[-0.01em]">{p.stat}</dd>
                  <dd className="mt-3 text-[0.9375rem] leading-snug text-slate">{p.label}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="btn btn-primary mt-12">
              Meet Ross <ArrowRight className="nudge" />
            </Link>
          </div>
          <Image
            src={councilDesk.src}
            alt={councilDesk.alt}
            width={councilDesk.w}
            height={councilDesk.h}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/5] w-full rounded-3xl bg-teal/10 object-cover lg:col-span-5"
            style={{ objectPosition: councilDesk.position }}
          />
        </div>
      </section>

      {/* Out in the community: photos only. */}
      <section aria-label="Ross in the community" className="pb-20 sm:pb-24 lg:pb-28">
        <ul tabIndex={0} aria-label="Photos of Ross in the community" className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-8 lg:mx-auto lg:max-w-[76rem] lg:px-10">
          {strip.map((g) => (
            <li key={g.src} className="w-[72%] shrink-0 snap-center sm:w-auto">
              <Image
                src={g.src}
                alt={g.alt}
                width={g.w}
                height={g.h}
                sizes="(min-width: 640px) 25vw, 72vw"
                className="aspect-[4/5] w-full rounded-2xl bg-teal/10 object-cover"
                style={{ objectPosition: g.position ?? "50% 40%" }}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Give. */}
      <section aria-labelledby="give" className="section bg-navy text-white">
        <div className="wrap">
          <h2 id="give" className="h2">
            Chip in.
          </h2>
          <div className="mt-10">
            <DonorCircles />
          </div>
        </div>
      </section>

      {/* Join: two actions, nothing else. */}
      <section aria-labelledby="join" className="section">
        <div className="wrap grid gap-4 md:grid-cols-2">
          <h2 id="join" className="sr-only">
            Join the campaign
          </h2>
          <Link href="/get-involved" className="group flex flex-col justify-between gap-12 rounded-3xl bg-navy p-8 text-white sm:p-10">
            <span className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.01em]">
              Volunteer, get a yard sign, or host Ross.
            </span>
            <span className="inline-flex items-center gap-2 font-semibold">
              Count me in <ArrowRight className="nudge" />
            </span>
          </Link>
          <ExternalLink
            href={site.newsletter.subscribe}
            arrow={false}
            className="group flex flex-col justify-between gap-12 rounded-3xl bg-white p-8 ring-1 ring-navy/10 sm:p-10"
          >
            <span className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.01em]">
              Stay in the loop on City Council.
            </span>
            <span className="inline-flex items-center gap-2 font-semibold text-teal-ink">
              Subscribe to {site.newsletter.name} <ArrowRight className="nudge" />
            </span>
          </ExternalLink>
        </div>
      </section>
    </>
  );
}
