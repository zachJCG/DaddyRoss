/**
 * High Water wave: a white stripe over a navy base, drawn on teal.
 * Two layers only. Full-bleed layout base, never a logo or an icon.
 * Geometry matches brand/source/kit.py band(): amp 1.83% of width,
 * wavelength 75% of width, stripe 2.83% of width, navy phase +1.3 rad.
 */
type Props = {
  /** CSS height of the band. */
  height?: string;
  /** Color above the wave (the section it sits on). */
  above?: string;
  className?: string;
};

const W = 1440;
const H = 160;
const AMP = 26;   // 0.0183 * W
const WL = 1080;  // 0.75 * W
const GAP = 41;   // 0.0283 * W
const TOP = 30;

function wave(y: number, phase: number) {
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 24) {
    pts.push(`${x},${(y + AMP * Math.sin((2 * Math.PI * x) / WL + phase)).toFixed(1)}`);
  }
  return `M-20,${H} L${pts.join(" ")} L${W + 20},${H} Z`;
}

const WHITE = wave(TOP, 0);
const NAVY = wave(TOP + GAP, 1.3);

export default function WaveBand({ height = "clamp(72px, 10vw, 150px)", above = "transparent", className }: Props) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height, background: above, marginBottom: -1 }}
    >
      <path d={WHITE} fill="var(--color-white)" />
      <path d={NAVY} fill="var(--color-navy)" />
    </svg>
  );
}
