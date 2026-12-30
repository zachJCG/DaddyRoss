import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { site, type Photo } from "@/content/site";
import Hero from "@/components/Hero";
import DonorCircles from "@/components/DonorCircles";
import { ArrowRight } from "@/components/icons";
import Words from "@/components/motion/Words";
import Odometer from "@/components/motion/Odometer";
import SurfText from "@/components/motion/SurfText";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** How each community photo flies in (start offset, start tilt) and leans on hover. --p is its place on the wave. */
const toss = [
  { "--tx": "-6rem", "--tr": "-14deg", "--tilt": "-2deg", "--p": "0rad" },
  { "--tx": "-2rem", "--tr": "9deg", "--tilt": "1.5deg", "--p": "1.1rad" },
  { "--tx": "2rem", "--tr": "-8deg", "--tilt": "-1.5deg", "--p": "2.2rad" },
  { "--tx": "6rem", "--tr": "13deg", "--tilt": "2deg", "--p": "3.3rad" },
] as Record<string, string>[];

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
          {site.values.map((v, n) => (
            <li key={v} data-rv="up" style={i(n)}>
              <Link href={`/values#${v.toLowerCase()}`} className="group block">
                <span className="flex items-center gap-3 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-mist">
                  <span aria-hidden="true" className="grow-x h-0.5 w-8 bg-teal transition-[width] duration-300 group-hover:w-12" />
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
            <h2 id="record" data-rv="words" className="h2">
              <Words text="Already getting it done." />
            </h2>
            <dl className="mt-12 grid gap-8 sm:grid-cols-3">
              {site.proof.map((p, n) => (
                <div key={p.label} data-rv="stat" style={i(n)} className="relative pt-[calc(1.25rem+2px)]">
                  <span aria-hidden="true" className="grow-x absolute inset-x-0 top-0 h-0.5 bg-teal" />
                  <dt className="sr-only">{p.label}</dt>
                  <dd className="text-[clamp(2.75rem,5vw,3.75rem)] font-black leading-none tracking-[-0.01em]">
                    <Odometer text={p.stat} />
                  </dd>
                  <dd className="mt-3 text-[0.9375rem] leading-snug text-slate">{p.label}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="btn btn-primary mt-12">
              Meet Ross <ArrowRight className="nudge" />
            </Link>
          </div>
          <div data-rv="fill" className="overflow-hidden rounded-3xl bg-teal/10 lg:col-span-5">
            <Image
              src={councilDesk.src}
              alt={councilDesk.alt}
              width={councilDesk.w}
              height={councilDesk.h}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/5] w-full object-cover"
              style={{ objectPosition: councilDesk.position }}
            />
          </div>
        </div>
      </section>

      {/* Out in the community: photos only. */}
      <section aria-label="Ross in the community" className="overflow-x-clip pb-20 sm:pb-24 lg:pb-28">
        <ul data-rv="toss" tabIndex={0} aria-label="Photos of Ross in the community" className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-8 lg:mx-auto lg:max-w-[76rem] lg:px-10">
          {strip.map((g, n) => (
            <li key={g.src} style={{ ...i(n), ...toss[n] }} className="snap-card relative w-[72%] shrink-0 snap-center sm:w-auto">
              <Image
                src={g.src}
                alt={g.alt}
                width={g.w}
                height={g.h}
                sizes="(min-width: 640px) 25vw, 72vw"
                className="ride aspect-[4/5] w-full rounded-2xl bg-teal/10 object-cover"
                style={{ objectPosition: g.position ?? "50% 40%" }}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Give. The slogan surfs in on the wave above it. */}
      <section aria-labelledby="give" className="bg-navy pb-20 text-white sm:pb-24 lg:pb-28">
        <SurfText words={["Vote Ross", site.electionDate ?? site.city]} />
        <div className="wrap pt-10 lg:pt-12">
          <h2 id="give" data-rv="words" className="h2">
            <Words text="Chip in." />
          </h2>
          <div className="mt-10">
            <DonorCircles />
          </div>
        </div>
      </section>

    </>
  );
}
