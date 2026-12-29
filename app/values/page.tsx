import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import ExternalLink from "@/components/ExternalLink";
import DonateButton from "@/components/DonateButton";
import Words from "@/components/motion/Words";
import ActedWord from "@/components/motion/ActedWord";
import Marked from "@/components/motion/Marked";

export const metadata: Metadata = { title: "Values", description: `${site.valuesLine}: what Ross Widenor stands for.` };

export default function Values() {
  return (
    <>
      <PageHeader
        label="Values"
        title={site.values.map((v) => (
          <span key={v} className="block">
            <ActedWord value={v} suffix="." />
          </span>
        ))}
        // The second term keeps SUSTAINABILITY. on one line inside the page margins on small phones.
        titleClassName="text-[min(clamp(2.25rem,7vw,5rem),calc((100vw-2.5rem)/9.2))]"
        lead="In Ross’s own words."
      />
      {site.values.map((v) => {
        const d = site.valueDetails[v];
        return (
          <section key={v} id={v.toLowerCase()} aria-labelledby={`${v.toLowerCase()}-title`} className="section border-b border-navy/10">
            <div className="wrap grid gap-6 lg:grid-cols-12 lg:gap-16">
              {/* Sized so the longest word, SUSTAINABILITY, always fits its column. */}
              <h2
                id={`${v.toLowerCase()}-title`}
                data-rv="act"
                className="h2 flex items-center gap-4 self-start lg:col-span-5 lg:text-[clamp(1.75rem,3.4vw,2.75rem)]"
              >
                <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-teal" />
                <ActedWord value={v} />
              </h2>
              <div className="lg:col-span-7">
                <p data-rv="up" className="text-[clamp(1.25rem,2.2vw,1.625rem)] leading-[1.5]">
                  <Marked text={d.text} phrase={d.mark} />
                </p>
                {d.link && (
                  <ExternalLink href={d.link.href} className="link mt-6 inline-flex items-center gap-1.5">
                    {d.link.label}
                  </ExternalLink>
                )}
              </div>
            </div>
          </section>
        );
      })}
      <section aria-labelledby="values-cta" className="section">
        <div className="wrap flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="values-cta" data-rv="words" className="h2 max-w-2xl">
            <Words text="Share these values? Join the campaign." />
          </h2>
          <div className="flex flex-wrap gap-3 lg:shrink-0 lg:flex-nowrap">
            <DonateButton size="lg" />
            <Link href="/get-involved" className="btn btn-lg btn-primary">
              Volunteer
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
