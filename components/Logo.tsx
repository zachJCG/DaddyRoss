import { site } from "@/content/site";

// Outlined SVGs from /brand/logos/svg (served at /brand/... by scripts/sync-brand.mjs).
const files = {
  /** Navy lockup with teal pipe, for paper/white backgrounds (header). */
  primary: { src: "/brand/logos/svg/logo-lockup-navy.svg", w: 1200, h: 489 },
  /** White lockup with mist pipe, for teal or navy backgrounds (footer, hero). */
  reverse: { src: "/brand/logos/svg/logo-lockup-white.svg", w: 1200, h: 489 },
  /** Teal ROSS, navy subline, for white backgrounds where color is wanted. */
  teal: { src: "/brand/logos/svg/logo-lockup-teal.svg", w: 1200, h: 489 },
  /** ROSS alone. */
  wordmark: { src: "/brand/logos/svg/wordmark-ross-navy.svg", w: 1200, h: 353 },
  wordmarkReverse: { src: "/brand/logos/svg/wordmark-ross-white.svg", w: 1200, h: 353 },
} as const;

type Props = {
  variant?: keyof typeof files;
  /** Rendered width in px. Brand minimum on screen: 160 for lockups, 96 for the wordmark. */
  width?: number;
  className?: string;
  alt?: string;
};

/** Renders the outlined brand SVGs. Never redraw or retype the logo. */
export default function Logo({ variant = "primary", width = 180, className, alt = site.name }: Props) {
  const f = files[variant];
  const min = variant.startsWith("wordmark") ? 96 : 160;
  const w = Math.max(width, min);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={f.src} alt={alt} width={w} height={Math.round((w * f.h) / f.w)} className={className} />
  );
}
