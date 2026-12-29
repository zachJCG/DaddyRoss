/** The teal line under a page header: a flat wave that sweeps in from the left. */
const W = 1440;
const d = Array.from({ length: 61 }, (_, i) => {
  const x = (i / 60) * W;
  return `${i ? "L" : "M"}${x.toFixed(0)},${(14 + 9 * Math.sin((2 * Math.PI * x) / (W * 0.75))).toFixed(1)}`;
}).join(" ");

export default function WaveLine({ className = "", below }: { className?: string; below?: "navy" }) {
  return (
    <svg viewBox={`0 0 ${W} 28`} preserveAspectRatio="none" aria-hidden="true" focusable="false" className={`wave-line -mb-px block h-7 w-full ${className}`}>
      {below && <path d={`${d} L${W},28 L0,28 Z`} fill="var(--color-navy)" />}
      <path d={d} fill="none" stroke="var(--color-teal)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
