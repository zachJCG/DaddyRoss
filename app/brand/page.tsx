import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { site } from "@/content/site";
import {
  brandFiles,
  inDir,
  stem,
  humanSize,
  titleFromStem,
  trimSize,
  type BrandFile,
} from "@/lib/brandFiles";
import Logo from "@/components/Logo";
import CopyButton from "@/components/CopyButton";
import ExternalLink from "@/components/ExternalLink";
import Words from "@/components/motion/Words";
import WaveLine from "@/components/motion/WaveLine";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export const metadata: Metadata = {
  title: "Brand Kit",
  description:
    "Logos, colors, type, print pieces, social graphics and the donate QR code for Ross Widenor for Mayor.",
  alternates: {
    types: {
      "application/json": "/brand/brand.json",
      "text/markdown": "/brand/README.md",
    },
  },
};

const colorNames: Record<string, string> = {
  fallsTeal: "Falls Teal",
  deepWater: "Deep Water",
  white: "White",
  mist: "Mist",
  tealInk: "Teal Ink",
  paper: "Paper",
  slate: "Slate",
  sun: "Sun",
};

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

/** White logos go on teal; navy and teal logos on white. */
function tileBg(name: string) {
  return /white/.test(name) ? "bg-teal" : "bg-white";
}

const expressLabels: Record<string, string> = {
  logos: "Logos",
  print: "Print",
  digital: "Digital",
  approvedSign: "Approved yard sign",
};

function Dl({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      download
      className="inline-flex min-h-9 items-center rounded-full px-3 text-sm font-semibold ring-1 ring-inset ring-navy/15 transition-colors hover:text-teal-ink hover:ring-teal-ink"
    >
      {children}
    </a>
  );
}

function Thumb({ f }: { f: BrandFile }) {
  return (
    <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-teal/10 p-2 sm:p-3">
      <Image
        src={f.url}
        alt=""
        width={f.width ?? 800}
        height={f.height ?? 600}
        sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
        className="max-h-full w-auto object-contain"
      />
    </div>
  );
}

function H2({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      data-rv="words"
      className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-black uppercase tracking-[-0.01em]"
    >
      <Words text={children} />
    </h2>
  );
}

export default function BrandPage() {
  const files = brandFiles();
  const logoSvgs = inDir(files, "logos/svg", "svg");
  const logoPngs = inDir(files, "logos/png", "png");
  const printPdfs = inDir(files, "print", "pdf");
  const printPngs = inDir(files, "print", "png");
  const social = [
    ...inDir(files, "social", "png"),
    ...inDir(files, "web", "png"),
  ];
  const colors = site.brand.colors as Record<string, string>;
  const colorUse = site.brand.colorUse as Record<string, string>;
  const express = site.brand.express as Record<string, string>;
  const zip = files.find((f) => f.name.endsWith(".zip"));

  // PNG export for an SVG logo: same name, different folder.
  const pngFor = (svg: string) =>
    logoPngs.find((p) => stem(p.name) === stem(svg));

  const toc = [
    ["logos", "Logos"],
    ["colors", "Colors"],
    ["type", "Type"],
    ["print", "Print"],
    ["social", "Social & Web"],
    ["qr", "QR Code"],
    ["express", "Editable Masters"],
    ["files", "All Files"],
  ];

  return (
    <>
      <section className="pb-8 pt-14 sm:pt-20">
        <div className="wrap">
          <Logo width={260} className="enter-up -ml-[7px] h-auto w-[200px] sm:-ml-[9px] sm:w-[280px]" />
          <h1 className="h1 enter mt-10">
            <Words text="Brand kit" start={1} />
          </h1>
          <p className="lead enter-up mt-5 max-w-2xl" style={i(3)}>
            Everything you need to make campaign materials that look right —
            logos, colors, type, print pieces and social graphics.
          </p>
          <div className="enter-up mt-8 flex flex-wrap gap-3" style={i(4)}>
            <a
              href="/brand/ross-for-mayor-brand-kit.zip"
              download
              className="btn btn-primary w-full sm:w-auto"
            >
              Download Full Kit (.zip{zip ? `, ${humanSize(zip.bytes)}` : ""})
            </a>
            <a href="/brand/README.md" className="btn btn-secondary">
              README
            </a>
            <a href="/brand/brand.json" className="btn btn-secondary">
              brand.json
            </a>
          </div>
          <nav aria-label="Brand kit sections" className="mt-10">
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {toc.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="block whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-inset ring-navy/10 transition-colors hover:text-teal-ink"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <WaveLine />
      <div>
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-14 py-12 sm:gap-20 sm:py-24">
          {/* Logos */}
          <section aria-labelledby="logos">
            <H2 id="logos">Logos</H2>
            <p className="mt-2 max-w-3xl text-slate">
              ROSS over MAYOR | MUNROE FALLS, in Montserrat Black. Letters are
              outlined, so the SVGs work without the font. Minimum width 160 px
              on screen or 1.5 inches in print for the lockup; below that, use
              the badge. Never add &ldquo;Widenor,&rdquo; &ldquo;for&rdquo; or
              &ldquo;Elect&rdquo; to the lockup, and don’t redraw, stretch
              or recolor it.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-6 lg:grid-cols-4">
              {logoSvgs.map((f, n) => {
                const png = pngFor(f.name);
                return (
                  <li
                    key={f.path}
                    data-rv="up"
                    style={i(n % 4)}
                    className="flex min-w-0 flex-col gap-2 sm:gap-3"
                  >
                    <div
                      className={`flex aspect-[5/3] min-h-0 items-center justify-center rounded-xl p-3 ring-1 ring-navy/10 sm:p-6 ${tileBg(f.name)}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.url}
                        alt=""
                        width={1200}
                        height={489}
                        loading="lazy"
                        className="max-h-full w-auto max-w-full object-contain"
                      />
                    </div>
                    <p className="text-[0.9375rem] font-bold leading-snug sm:text-base">
                      {titleFromStem(stem(f.name).replace(/^logo-/, ""))}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Dl href={f.url}>SVG</Dl>
                      {png && <Dl href={png.url}>PNG</Dl>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Colors */}
          <section aria-labelledby="colors">
            <H2 id="colors">Colors</H2>
            <p className="mt-2 max-w-3xl text-slate">
              Click a hex code to copy it. White on Falls Teal is 2.9:1, so
              it’s for ROSS and big display type only; put body copy on
              navy or paper. Teal Ink, Paper and Slate are for the website, never
              signs.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {Object.entries(colors).filter(([key]) => key !== "sun").map(([key, hex], n) => (
                <li
                  key={key}
                  data-rv="up"
                  style={i(n % 4)}
                  className="overflow-hidden rounded-xl ring-1 ring-navy/10"
                >
                  <div className="pour h-16 border-b border-navy/10 sm:h-28" style={{ background: hex }} />
                  <div className="flex flex-col items-start gap-2 p-3 sm:p-4">
                    <p className="text-base font-bold sm:text-lg">
                      {colorNames[key] ?? key}
                    </p>
                    <p className="text-sm text-slate sm:text-base">
                      {colorUse[key]}
                    </p>
                    <CopyButton
                      value={hex.toUpperCase()}
                      label={`${colorNames[key] ?? key} hex`}
                    />
                    <p className="text-sm text-slate">RGB {rgb(hex)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Type */}
          <section aria-labelledby="type">
            <H2 id="type">Type</H2>
            <p className="mt-2 max-w-3xl text-slate">
              Montserrat for everything — free under the SIL Open Font License
              on{" "}
              <ExternalLink
                href="https://fonts.google.com/specimen/Montserrat"
                arrow={false}
                className="link"
              >
                Google Fonts
              </ExternalLink>{" "}
              and in Adobe Fonts (kit tue7jxo). Headlines and the lockup are all
              caps; body copy is sentence case.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div data-rv="up" className="rounded-xl bg-white p-6 ring-1 ring-navy/10">
                <p className="text-5xl font-black uppercase leading-none">
                  Ross
                </p>
                <p className="mt-4 font-bold">Black 900</p>
                <p className="text-base text-slate">
                  The name, subheads and headlines. ROSS tracks −0.01 em.
                </p>
              </div>
              <div data-rv="up" className="rounded-xl bg-white p-6 ring-1 ring-navy/10">
                <p className="text-2xl font-black uppercase leading-none tracking-[0.06em]">
                  Mayor <span className="text-teal">|</span> Munroe Falls
                </p>
                <p className="mt-6 font-bold">Black 900, +0.06 em</p>
                <p className="text-base text-slate">
                  The subline, about 20% of the ROSS size. Bold 700 is fine for
                  web buttons.
                </p>
              </div>
              <div data-rv="up" className="rounded-xl bg-white p-6 ring-1 ring-navy/10">
                <p className="text-2xl leading-snug">Body text reads easily.</p>
                <p className="mt-4 font-bold">Regular 400</p>
                <p className="text-base text-slate">
                  Body text and disclaimers
                </p>
              </div>
            </div>
          </section>

          {/* Print */}
          <section aria-labelledby="print">
            <H2 id="print">Print</H2>
            <p className="mt-2 max-w-3xl text-slate">
              Print-ready PDFs at trim size. Ask your printer about bleed, and
              proof the QR code before a full run.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-6 lg:grid-cols-4">
              {printPdfs.map((pdf, n) => {
                const png = printPngs.find(
                  (p) => stem(p.name) === stem(pdf.name),
                );
                return (
                  <li
                    key={pdf.path}
                    data-rv="up"
                    style={i(n % 4)}
                    className="flex min-w-0 flex-col gap-2 sm:gap-3"
                  >
                    {png && <Thumb f={png} />}
                    <p className="text-[0.9375rem] font-bold leading-snug sm:text-base">
                      {titleFromStem(stem(pdf.name))}
                    </p>
                    <p className="-mt-1 text-sm text-slate sm:-mt-2">
                      {trimSize(pdf.name)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Dl href={pdf.url}>PDF · {humanSize(pdf.bytes)}</Dl>
                      {png && <Dl href={png.url}>PNG</Dl>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Social & web */}
          <section aria-labelledby="social">
            <H2 id="social">Social &amp; Web</H2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-6 lg:grid-cols-4">
              {social.map((f, n) => (
                <li
                  key={f.path}
                  data-rv="up"
                  style={i(n % 4)}
                  className="flex min-w-0 flex-col gap-2 sm:gap-3"
                >
                  <Thumb f={f} />
                  <p className="text-[0.9375rem] font-bold leading-snug sm:text-base">
                    {titleFromStem(stem(f.name))}
                  </p>
                  <p className="-mt-1 text-sm text-slate sm:-mt-2">
                    {f.width} × {f.height} px
                  </p>
                  <div>
                    <Dl href={f.url}>PNG · {humanSize(f.bytes)}</Dl>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* QR */}
          <section aria-labelledby="qr">
            <H2 id="qr">Donate QR Code</H2>
            <div className="mt-8 flex flex-wrap items-center gap-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/qr/actblue-donate-qr.svg"
                alt="QR code for the ActBlue donation page"
                width={180}
                height={180}
                className="size-40 rounded-xl bg-white ring-1 ring-navy/10 sm:size-[180px]"
              />
              <div className="flex flex-col items-start gap-3">
                <p className="max-w-md text-slate [overflow-wrap:anywhere]">
                  Opens {site.donateUrl.replace("https://", "")}
                </p>
                <div className="flex gap-2">
                  {inDir(files, "qr").map((f) => (
                    <Dl key={f.path} href={f.url}>
                      {f.ext.toUpperCase()}
                    </Dl>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Express */}
          <section aria-labelledby="express">
            <H2 id="express">Editable Masters</H2>
            <p className="mt-2 max-w-3xl text-slate">
              The Adobe Express files the kit was built from. Text is live, and
              the wave is a native shape.
            </p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {Object.entries(express).map(([k, url]) => (
                <li key={k}>
                  <ExternalLink
                    href={url}
                    className="btn btn-secondary h-auto min-h-12 max-w-full py-3 whitespace-normal"
                  >
                    {expressLabels[k] ?? k} in Adobe Express
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </section>

          {/* All files */}
          <section aria-labelledby="files">
            <H2 id="files">All Files</H2>
            <details className="group mt-4">
              <summary className="btn btn-secondary cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">
                  Show all {files.length} files
                </span>
                <span className="hidden group-open:inline">Hide file list</span>
              </summary>
              <ul className="mt-6 columns-1 gap-8 text-base sm:columns-2 lg:columns-3">
                {files.map((f) => (
                  <li key={f.path} className="break-inside-avoid py-1">
                    <a
                      href={f.url}
                      className="text-teal-ink underline-offset-2 [overflow-wrap:anywhere] hover:underline"
                    >
                      {f.path}
                    </a>{" "}
                    <span className="text-sm text-slate">
                      {humanSize(f.bytes)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        </div>
      </div>
    </>
  );
}
