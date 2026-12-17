import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import DonorCircles from "@/components/DonorCircles";
import Copy from "@/components/Copy";

export const metadata: Metadata = { title: "Donate", description: `Donate to ${site.name} through ActBlue.` };

export default function Donate() {
  return (
    <>
      <PageHeader label="Donate" title="Chip in for Munroe Falls" lead={site.donate.pitch} />
      <section className="section bg-navy text-white" aria-labelledby="circles">
        <div className="wrap">
          <p className="label label-light">Donor Circles</p>
          <h2 id="circles" className="h2">Pick your circle</h2>
          <DonorCircles />

          <div className="mt-14 flex flex-col gap-8 border-t border-foam/20 pt-10 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5 rounded-2xl bg-white p-4 pr-6 text-navy">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/qr/actblue-donate-qr.svg" alt="QR code for the ActBlue donation page" width={128} height={128} className="h-32 w-32" />
              <p className="max-w-[12ch] font-medium leading-snug">Scan to donate on your phone</p>
            </div>
            <p className="max-w-md text-foam">Prefer your phone? Point your camera at the code to open the same secure ActBlue form.</p>
          </div>
        </div>
      </section>
      <section className="section bg-paper" aria-labelledby="fine-print">
        <div className="wrap max-w-3xl">
          <h2 id="fine-print" className="text-xl font-bold">Fine print</h2>
          <div className="mt-4 grid gap-3 text-base text-slate">
            {site.donate.finePrint.map((t) => <Copy key={t} text={t} />)}
          </div>
        </div>
      </section>
    </>
  );
}
