import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import DonateButton from "./DonateButton";
import WaveBand from "./WaveBand";

const WAVE_H = "clamp(72px, 10vw, 150px)";

/**
 * The approved yard sign as live HTML: white ROSS on Falls Teal, the High Water
 * wave, then MAYOR | MUNROE FALLS on navy. Ross's photo stands in the wave.
 * Body text stays on navy, never on teal (white on teal is 2.9:1).
 */
export default function Hero() {
  const photo = site.photos.headshot;
  return (
    <section aria-labelledby="hero-name" className="bg-navy text-white" style={{ "--wave-h": WAVE_H } as CSSProperties}>
      <div className="relative isolate overflow-hidden bg-teal">
        <div className="wrap grid items-end gap-6 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16 lg:pt-12">
          <h1
            id="hero-name"
            className="text-center font-black uppercase leading-[0.8] text-white lg:self-center lg:pb-[var(--wave-h)] lg:text-left"
          >
            <span className="block text-[clamp(5rem,26vw,12rem)] tracking-[-0.01em]">Ross</span>
            <span className="sr-only">for Mayor of Munroe Falls</span>
          </h1>

          <div className="mx-auto mt-2 w-[min(76%,19rem)] pb-[calc(var(--wave-h)*0.4)] lg:mx-0 lg:mt-0 lg:w-full lg:pb-[calc(var(--wave-h)*0.35)]">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              preload
              sizes="(min-width: 1024px) 384px, 288px"
              className="aspect-square w-full rounded-t-full bg-navy/20 object-cover"
              style={{ objectPosition: photo.position }}
            />
          </div>
        </div>
        <WaveBand height={WAVE_H} className="absolute inset-x-0 bottom-0 z-10" />
      </div>

      <div className="wrap pb-4 pt-6 text-center sm:pt-8 lg:text-left">
        <p className="text-[clamp(1.125rem,5.2vw,2.4rem)] font-black uppercase leading-none tracking-[0.06em] text-white">
          Mayor <span className="text-mist">|</span> Munroe Falls
        </p>
        <p className="mx-auto mt-6 max-w-md text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold leading-snug text-white lg:mx-0">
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
