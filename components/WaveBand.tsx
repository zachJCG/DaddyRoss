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
  /** Let the water move. The two layers slide sideways together, so the white stripe never pinches shut. */
  live?: boolean;
};

const W = 1440;
const H = 160;
const AMP = 26;   // 0.0183 * W
const WL = 1080;  // 0.75 * W
const GAP = 41;   // 0.0283 * W
const TOP = 30;

function wave(y: number, phase: number, from = -20, to = W + 20, bottom = H) {
  const pts: string[] = [];
  for (let x = from; x <= to; x += 24) {
    pts.push(`${x},${(y + AMP * Math.sin((2 * Math.PI * x) / WL + phase)).toFixed(1)}`);
  }
  return `M${from},${bottom} L${pts.join(" ")} L${to},${bottom} Z`;
}

const WHITE = wave(TOP, 0);
const NAVY = wave(TOP + GAP, 1.3);
// One extra wavelength, plus slack at both ends, so the loop has no seam. White stops
// under the navy and navy runs past the bottom, so no hairline shows below the band.
const LONG_W = W + WL;
const LONG_WHITE = wave(TOP, 0, -120, LONG_W + 120, H - 20);
const LONG_NAVY = wave(TOP + GAP, 1.3, -120, LONG_W + 120, H + 40);

function Layer({ d, fill }: { d: string; fill: string }) {
  return (
    <svg viewBox={`0 0 ${LONG_W} ${H}`} preserveAspectRatio="none" focusable="false">
      <path d={d} fill={fill} />
    </svg>
  );
}

export default function WaveBand({ height = "clamp(72px, 10vw, 150px)", above = "transparent", className = "", live = false }: Props) {
  if (live) {
    return (
      <div data-live="on" aria-hidden="true" className={`wave-live ${className}`} style={{ height, background: above }}>
        <div className="wave-drift">
          <Layer d={LONG_WHITE} fill="var(--color-white)" />
        </div>
        <div className="wave-drift">
          <div className="wave-wobble">
            <Layer d={LONG_NAVY} fill="var(--color-navy)" />
          </div>
        </div>
      </div>
    );
  }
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
