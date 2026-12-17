import { site } from "@/content/site";

const files = {
  primary: { src: "/brand/logos/svg/logo-primary-color.svg", w: 1072, h: 437 },
  reverse: { src: "/brand/logos/svg/logo-primary-reverse.svg", w: 1072, h: 437 },
  sign: { src: "/brand/logos/svg/logo-sign-lockup-white.svg", w: 1065, h: 430 },
} as const;

type Props = {
  variant?: keyof typeof files;
  /** Rendered width in px. Brand minimum on screen is 160. */
  width?: number;
  className?: string;
  alt?: string;
};

/** Renders the outlined brand SVGs. Never redraw the logo. */
export default function Logo({ variant = "primary", width = 180, className, alt = site.name }: Props) {
  const f = files[variant];
  const w = Math.max(width, 160);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={f.src} alt={alt} width={w} height={Math.round((w * f.h) / f.w)} className={className} />
  );
}
