import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import ExternalLink from "@/components/ExternalLink";
import DonateButton from "@/components/DonateButton";

export const metadata: Metadata = { title: "Values", description: `${site.valuesLine}: what Ross Widenor stands for.` };

export default function Values() {
  return (
    <>
      <PageHeader
        label="Values"
        title={site.values.map((v) => (
          <span key={v} className="block">
            {v}.
          </span>
        ))}
        titleClassName="text-[clamp(2.25rem,7vw,5rem)]"
        lead="In Ross’s own words."
      />
      {site.values.map((v) => {
        const d = site.valueDetails[v];
        return (
          <section key={v} id={v.toLowerCase()} aria-labelledby={`${v.toLowerCase()}-title`} className="section border-b border-navy/10">
            <div className="wrap grid gap-6 lg:grid-cols-12 lg:gap-16">
              <h2 id={`${v.toLowerCase()}-title`} className="h2 flex items-center gap-4 self-start lg:col-span-4">
                <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-teal" />
                {v}
              </h2>
              <div className="lg:col-span-8">
                <p className="text-[clamp(1.25rem,2.2vw,1.625rem)] leading-[1.5]">{d.text}</p>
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
          <h2 id="values-cta" className="h2 max-w-2xl">
            Share these values? Join the campaign.
          </h2>
          <div className="flex flex-wrap gap-3">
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
