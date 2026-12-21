import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import ExternalLink from "@/components/ExternalLink";
import { MailIcon } from "@/components/icons";

export const metadata: Metadata = { title: "About Ross", description: `About ${site.candidate}, candidate for Mayor of ${site.city}.` };

export default function About() {
  const { councilDesk: photo } = site.photos;
  const src = site.about.recordSource;
  const [firstBio, ...restBio] = site.about.bio;
  return (
    <>
      <PageHeader
        label="About"
        title="Meet Ross Widenor"
        lead={`Currently ${site.currentRole} on ${site.currentBody}.`}
      />

      <section aria-labelledby="bio" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.w}
                height={photo.h}
                preload
                sizes="(min-width: 1024px) 440px, (min-width: 640px) 60vw, 100vw"
                className="aspect-[4/5] w-full max-w-md rounded-2xl bg-teal/10 object-cover lg:max-w-none"
                style={{ objectPosition: photo.position }}
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <h2 id="bio" className="eyebrow">
              Biography
            </h2>
            <p className="mt-6 text-[clamp(1.25rem,2.2vw,1.5rem)] leading-[1.5] text-navy">{firstBio}</p>
            {restBio.map((p) => (
              <p key={p} className="mt-6 text-slate">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="record" className="section bg-white">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="record" className="h2">
              The record so far
            </h2>
            <p className="mt-5 text-base text-slate">
              Sources: Ross’s newsletter,{" "}
              <ExternalLink href={src.url} arrow={false} className="link">
                {src.title}
              </ExternalLink>
              , and a conversation with Ross.
            </p>
          </div>
          <ul className="border-t border-navy/15 lg:col-span-7">
            {site.about.record.map((r) => (
              <li key={r} className="flex gap-4 border-b border-navy/15 py-5">
                <span aria-hidden="true" className="mt-[0.6em] size-2 shrink-0 rounded-full bg-teal" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-20">
          <div id="contact" className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
            <div className="lg:col-span-7">
              <h2 className="h2">Get in touch</h2>
              <p className="lead mt-5">Questions, ideas, or a neighborhood concern? Email Ross directly.</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a href={`mailto:${site.email}`} className="btn btn-lg btn-primary h-auto min-h-14 max-w-full py-3 whitespace-normal [overflow-wrap:anywhere]">
                <MailIcon className="shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{site.email}</span>
              </a>
              <Link href="/get-involved" className="btn btn-lg btn-secondary">
                Volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
