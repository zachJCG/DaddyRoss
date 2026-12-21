import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import DonateButton from "./DonateButton";
import RiverBand from "./RiverBand";

const RIVER_H = "clamp(88px, 11vw, 168px)";

/**
 * The yard sign, rebuilt as live HTML (spec 5.2): the city strip, the name
 * lockup on teal, and the river. Ross's photo sits in the river; the navy band
 * with the values line follows on the page.
 */
export default function Hero() {
  const photo = site.photos.headshot;
  return (
    <section
      aria-labelledby="hero-name"
      className="relative isolate overflow-hidden bg-teal"
      style={{ "--river-h": RIVER_H } as CSSProperties}
    >
      <div className="relative">
        <svg
          viewBox="0 0 1000 70"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-[clamp(52px,6.5vw,92px)] w-full"
        >
          <path d="M0 0 H1000 V40 C 804 79 565 14 326 40 C 174 56 65 66 0 50 Z" fill="var(--color-paper)" />
        </svg>
        <p className="wrap absolute inset-x-0 top-[clamp(8px,1.3vw,18px)] text-[clamp(0.75rem,1.5vw,1.125rem)] font-medium uppercase leading-none tracking-[0.3em] text-navy">
          {site.city}
        </p>
      </div>

      <div className="wrap grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-16 lg:pt-6">
        <div className="lg:self-center lg:pb-[calc(var(--river-h)+1rem)]">
          <h1 id="hero-name" className="text-white [--F:clamp(4rem,17vw,7.5rem)] lg:[--F:clamp(5rem,8.5vw,8.5rem)]">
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
          <p className="mt-7 max-w-md text-[clamp(1.125rem,1.8vw,1.375rem)] font-medium leading-snug text-white sm:mt-9">
            {site.promise}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
            <DonateButton size="lg" />
            <Link href="/get-involved" className="btn btn-lg btn-primary">
              Volunteer
            </Link>
          </div>
        </div>

        <div className="mx-auto w-[min(78%,20rem)] self-end lg:mx-0 lg:w-full">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            preload
            sizes="(min-width: 1024px) 400px, 320px"
            className="aspect-[4/5] w-full rounded-t-full bg-foam object-cover"
            style={{ objectPosition: photo.position }}
          />
        </div>
      </div>

      <RiverBand height={RIVER_H} className="absolute inset-x-0 bottom-0 z-10" />
    </section>
  );
}
