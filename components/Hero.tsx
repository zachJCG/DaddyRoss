import Link from "next/link";
import { site } from "@/content/site";
import RiverBand from "./RiverBand";

/** The yard sign, rebuilt as live HTML (spec 5.2). */
export default function Hero() {
  const photo = site.photos.headshot;
  return (
    <section aria-labelledby="hero-name" className="bg-teal">
      {/* Paper top strip */}
      <div className="relative bg-teal">
        <svg viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true" className="block h-[clamp(56px,7vw,96px)] w-full">
          <path d="M0 0 H1000 V40 C 804 79 565 14 326 40 C 174 56 65 66 0 50 Z" fill="var(--color-paper)" />
        </svg>
        <p className="wrap absolute inset-x-0 top-[clamp(8px,1.4vw,18px)] text-[clamp(0.8rem,1.6vw,1.15rem)] font-medium uppercase tracking-[0.27em] text-navy">
          {site.city}
        </p>
      </div>

      <div className="wrap grid items-center gap-10 pb-6 pt-8 sm:pt-12 lg:grid-cols-[1fr_auto]">
        <h1 id="hero-name" className="text-white [--F:clamp(4rem,14vw,11rem)] lg:[--F:clamp(4rem,11vw,11rem)]">
          <span className="inline-flex flex-col">
            <span
              className="block font-medium uppercase leading-none text-foam"
              style={{ fontSize: "calc(var(--F) * 0.274)", letterSpacing: "0.48em", marginLeft: "calc(var(--F) * 0.06)" }}
            >
              Ross
            </span>
            <span
              className="mt-[calc(var(--F)*0.06)] block font-bold uppercase leading-none"
              style={{ fontSize: "var(--F)", letterSpacing: "-0.006em" }}
            >
              Widenor
            </span>
            <span
              className="mt-[calc(var(--F)*0.12)] block self-end font-medium uppercase leading-none"
              style={{ fontSize: "calc(var(--F) * 0.25)", letterSpacing: "0.38em", marginRight: "-0.38em" }}
            >
              For Mayor
            </span>
          </span>
        </h1>

        {photo && (
          <figure className="mx-auto w-full max-w-[220px] sm:max-w-[280px] lg:mx-0 lg:max-w-[360px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              fetchPriority="high"
              className="aspect-square w-full rounded-full object-cover ring-[6px] ring-foam"
            />
          </figure>
        )}
      </div>

      <RiverBand />
      <div className="bg-navy pb-14 pt-2 text-white sm:pb-20">
        <div className="wrap flex flex-col items-center gap-8 text-center">
          <p className="text-[clamp(0.85rem,1.8vw,1.25rem)] font-medium uppercase tracking-[0.3em]">
            {site.values.join("  ·  ")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={site.donateUrl} className="btn btn-donate">Donate</a>
            <Link href="/get-involved" className="btn btn-outline-white">Volunteer</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
