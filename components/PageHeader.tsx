import type { CSSProperties, ReactNode } from "react";
import Words from "./motion/Words";
import WaveLine from "./motion/WaveLine";

/** Interior page opener: small context label, the page title, an optional lead. */
export default function PageHeader({
  label,
  title,
  lead,
  titleClassName = "",
  children,
  aside,
  floaty = false,
  below,
}: {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  titleClassName?: string;
  children?: ReactNode;
  /** Decoration standing on the wave line: beside the title from md up, under the text on phones. */
  aside?: ReactNode;
  /** The title bobs on the water (404, thank you). */
  floaty?: boolean;
  /** Color of the section underneath, so the wave runs into it. Defaults to paper. */
  below?: "navy";
}) {
  return (
    // No wave line when the header is the whole page (404, thank you).
    <div className="group/head relative overflow-clip">
      <div className={`wrap pt-14 ${aside ? "md:grid md:grid-cols-[minmax(0,1fr)_44%] md:gap-x-8 md:pt-16 lg:gap-x-10" : "pb-14 sm:pb-20 sm:pt-20 lg:pt-24"}`}>
        <div className={aside ? "md:self-center md:pb-14" : undefined}>
          <p className="eyebrow enter-up">{label}</p>
          <h1 className={`h1 enter mt-5 max-w-4xl${floaty ? " floaty" : ""} ${titleClassName}`}>
            {typeof title === "string" ? <Words text={title} /> : title}
          </h1>
          {lead && (
            <p className="lead enter-up mt-6 max-w-2xl" style={{ "--i": 3 } as CSSProperties}>
              {lead}
            </p>
          )}
          {children && (
            <div className="enter-up" style={{ "--i": 4 } as CSSProperties}>
              {children}
            </div>
          )}
        </div>
        {aside}
      </div>
      <WaveLine below={below} className="group-only/head:hidden" />
    </div>
  );
}
