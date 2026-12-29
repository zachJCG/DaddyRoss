import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import DonorCircles from "@/components/DonorCircles";
import Copy from "@/components/Copy";
import Words from "@/components/motion/Words";

export const metadata: Metadata = { title: "Donate", description: `Donate to ${site.candidate} for Mayor through ActBlue.` };

export default function Donate() {
  return (
    <>
      <PageHeader label="Donate" title="Chip in for Munroe Falls" lead={site.donate.pitch} below="navy" />
      <section aria-labelledby="circles" className="section bg-navy text-white">
        <div className="wrap">
          <h2 id="circles" data-rv="words" className="h2">
            <Words text="Pick your circle" />
          </h2>
          <div className="mt-12">
            <DonorCircles />
          </div>
          <p className="mt-6 text-sm text-mist">Contributions are processed securely by ActBlue, in a new tab.</p>

          {/* On a computer, the QR code hands the gift off to a phone. Phones skip it. */}
          <div data-rv="up" className="mt-16 hidden items-center gap-8 border-t border-white/10 pt-12 md:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/qr/actblue-donate-qr.svg"
              alt="QR code for the ActBlue donation page"
              width={136}
              height={136}
              className="size-[8.5rem] rounded-xl bg-white p-2.5"
            />
            <div>
              <p className="text-xl font-bold">Rather give from your phone?</p>
              <p className="mt-1 max-w-md text-mist">Point your camera at the code to open the same secure ActBlue form.</p>
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="fine-print" className="section">
        <div className="wrap">
          <h2 id="fine-print" className="h3">
            Fine print
          </h2>
          <div className="mt-4 grid max-w-2xl gap-3 text-base text-slate">
            {site.donate.finePrint.map((t) => (
              <Copy key={t} text={t} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
