/**
 * The river: three flowing strokes (white, Seafoam, River Blue) over a navy fill.
 * Shape from brand/source/kit.py waves(). Always full-bleed — never an icon.
 */
type Props = {
  /** CSS height of the band. */
  height?: string;
  /** Wave amplitude in viewBox units (viewBox is 1000 × 200). */
  amp?: number;
  /** CSS stroke width (screen pixels; strokes don't scale). */
  stroke?: string;
  /** Fill below the river. */
  fill?: string;
  /** Background above the river (the section it sits on). */
  above?: string;
  className?: string;
};

const W = 1000;
const H = 200;
const COLORS = ["#FFFFFF", "#BFE6E2", "#1E6FAE"]; // white, foam, river (bottom to top)

function d(Y: number, amp: number) {
  const f = (n: number) => n.toFixed(1);
  return (
    `M0 ${f(Y)} C ${f(W * 0.283)} ${f(Y - amp)} ${f(W * 0.543)} ${f(Y - amp)} ${f(W * 0.717)} ${f(Y)} ` +
    `C ${f(W * 0.848)} ${f(Y + amp * 0.74)} ${f(W * 0.946)} ${f(Y + amp)} ${W} ${f(Y + amp * 0.61)}`
  );
}

export default function RiverBand({
  height = "clamp(80px, 11vw, 160px)",
  amp = 50,
  stroke = "clamp(3px, 0.55vw, 8px)",
  fill = "#0F3554",
  above = "transparent",
  className,
}: Props) {
  const y = 112;
  const gap = 17;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height, background: above, marginBottom: -1 }}
    >
      <path d={`${d(y + gap * 1.3, amp)} V${H} H0 Z`} fill={fill} />
      {COLORS.map((c, i) => (
        <path
          key={c}
          d={d(y - i * gap, amp)}
          fill="none"
          stroke={c}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: stroke }}
        />
      ))}
    </svg>
  );
}
