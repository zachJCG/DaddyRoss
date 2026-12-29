import type { ReactNode } from "react";

/** Interior page opener: small context label, the page title, an optional lead. */
export default function PageHeader({
  label,
  title,
  lead,
  titleClassName = "",
  children,
}: {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  titleClassName?: string;
  children?: ReactNode;
}) {
  return (
    // No rule when the header is the whole page (404, thank you).
    <div className="border-b border-navy/10 only:border-b-0">
      <div className="wrap pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
        <p className="eyebrow">{label}</p>
        <h1 className={`h1 mt-5 max-w-4xl ${titleClassName}`}>{title}</h1>
        {lead && <p className="lead mt-6 max-w-2xl">{lead}</p>}
        {children}
      </div>
    </div>
  );
}
