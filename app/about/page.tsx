import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { formatDate } from "@/lib/substack";
import PageHeader from "@/components/PageHeader";
import Copy from "@/components/Copy";

export const metadata: Metadata = { title: "About Ross", description: `About ${site.candidate}, candidate for Mayor of ${site.city}.` };

export default function About() {
  const photo = site.photos.councilDesk;
  const casual = site.photos.casual;
  const src = site.about.recordSource;
  return (
    <>
      <PageHeader label="About" title="Meet Ross Widenor" lead={`Currently serving on ${site.currentRole}.`} />

      <section className="section bg-paper">
        <div className="wrap grid gap-12 md:grid-cols-[340px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} className="aspect-[2/3] w-full max-w-[340px] self-start rounded-[20px] object-cover" />
          <div className="max-w-3xl">
            <p className="label">Bio</p>
            <Copy text={site.about.bio} className="lead" />

            <p className="label mt-14">Current Role</p>
            <p className="text-2xl font-bold">{site.currentRole}</p>

            <p className="label mt-14">On Council</p>
            <h2 className="h2">The record so far</h2>
            <ul className="mt-8 grid gap-4">
              {site.about.record.map((r) => (
                <li key={r} className="flex gap-4">
                  <span aria-hidden="true" className="mt-[0.8em] h-[3px] w-6 shrink-0 rounded-full bg-teal" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-base text-slate">
              Sources: Ross&apos;s newsletter,{" "}
              <a href={src.url} className="font-medium text-river underline underline-offset-2">{src.title}</a>, and a conversation with Ross.
            </p>

          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="in-his-words">
        <div className="wrap">
          <a href={src.url} className="card group grid gap-8 border-t-[6px] border-teal !p-8 sm:!p-12 md:grid-cols-[200px_1fr_auto] md:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={casual.src} alt={casual.alt} width={casual.w} height={casual.h} loading="lazy" className="aspect-square w-40 rounded-full object-cover ring-4 ring-foam md:w-full" />
            <div>
              <p className="label">In His Own Words · {formatDate(`${src.date}T12:00:00Z`)}</p>
              <h2 id="in-his-words" className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-tight group-hover:text-river">
                {src.subtitle}
              </h2>
              <p className="mt-4 max-w-2xl text-slate">
                Ross looks back on his first term on Council — from the Park Board to Council President — and on what
                the city got done in 2025. &ldquo;{site.about.quote}&rdquo;
              </p>
            </div>
            <span className="btn btn-navy self-start md:self-center">Read on Substack</span>
          </a>
          <p className="mt-6 text-base text-slate">
            More from Ross: <Link href="/news" className="font-medium text-river underline underline-offset-2">the newsletter</Link>.
          </p>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="wrap max-w-3xl">
          <p className="label">Contact</p>
          <Copy text={site.about.contact} className="lead" />
        </div>
      </section>
    </>
  );
}
