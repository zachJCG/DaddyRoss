import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import DonateButton from "./DonateButton";
import WaveBand from "./WaveBand";

const WAVE_H = "clamp(72px, 10vw, 150px)";

/**
 * The approved yard sign as live HTML: white ROSS on Falls Teal, the High Water
 * wave, then the navy base. VOTE over ROSS, with the election date under it
 * once site.electionDate is set. Ross's photo stands in the wave.
 * From lg the type shrinks with the column beside the photo (100vw - 37rem) so
 * ROSS never runs under it. The photo ends at 0.64 of the wave height, just below
 * the wave's lowest dip, so its square bottom edge never shows.
 * Body text stays on navy, never on teal (white on teal is 2.9:1).
 */
export default function Hero() {
  const photo = site.photos.headshot;
  return (
    <section aria-labelledby="hero-name" className="bg-navy text-white" style={{ "--wave-h": WAVE_H } as CSSProperties}>
      <div className="relative isolate overflow-hidden bg-teal">
        <div className="wrap grid items-end gap-6 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16 lg:pt-12">
          <h1
            id="hero-name"
            className="text-center font-black uppercase leading-[0.8] text-white lg:self-center lg:pb-[var(--wave-h)] lg:text-left"
          >
            <span className="block text-[clamp(2rem,10vw,4.5rem)] tracking-[0.06em] lg:text-[min(4.5rem,calc((100vw-37rem)/7.9))]">Vote</span>
            <span className="mt-[0.06em] block text-[clamp(5rem,26vw,12rem)] tracking-[-0.01em] lg:-ml-[0.05em] lg:text-[min(12rem,calc((100vw-37rem)/2.95))]">Ross</span>
            <span className="sr-only"> for Mayor of Munroe Falls</span>
            {site.electionDate && (
              <span className="mt-[0.35em] block text-[clamp(1.5rem,7.5vw,3.25rem)] tracking-[0.06em] lg:text-[min(3.25rem,calc((100vw-37rem)/10.9))]">
                {site.electionDate}
              </span>
            )}
          </h1>

          <div className="mx-auto mt-2 w-[min(88%,23rem)] pb-[calc(var(--wave-h)*0.64)] lg:mx-0 lg:mt-0 lg:w-full">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              preload
              sizes="(min-width: 1024px) 448px, 368px"
              className="aspect-square w-full rounded-t-full bg-navy/20 object-cover"
              style={{ objectPosition: "50% 100%" }}
            />
          </div>
        </div>
        <WaveBand height={WAVE_H} className="absolute inset-x-0 bottom-0 z-10" />
      </div>

      <div className="wrap pb-4 pt-6 text-center sm:pt-8 lg:text-left">
        <p className="mx-auto max-w-md text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold leading-snug text-white lg:mx-0">
          {site.promise}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
          <DonateButton size="lg" />
          <Link href="/get-involved" className="btn btn-lg btn-outline-light">
            Volunteer
          </Link>
        </div>
      </div>
    </section>
  );
}
