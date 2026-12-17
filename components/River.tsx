/**
 * The river band from the brand kit: three flowing lines (River Blue, Seafoam,
 * White) over a Deep Water base. Paths are taken directly from the kit's
 * yard-sign artwork. Use only as a full-width base band.
 */
type Props = {
  /** Color of the area above the river (usually the section background). */
  above?: string;
  className?: string;
};

export default function River({ above = "transparent", className }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 416 920 160"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height: "clamp(72px, 11vw, 150px)", background: above }}
    >
      <path d="M0 520 C 260 474 500 474 660 520 C 780 554 870 566 920 548 V576 H0 Z" fill="#0F3554" />
      <path
        d="M0 500 C 260 454 500 454 660 500 C 780 534 870 546 920 528"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M0 484 C 260 438 500 438 660 484 C 780 518 870 530 920 512"
        fill="none"
        stroke="#BFE6E2"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M0 468 C 260 422 500 422 660 468 C 780 502 870 514 920 496"
        fill="none"
        stroke="#1E6FAE"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
}
