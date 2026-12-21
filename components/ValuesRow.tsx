import { site } from "@/content/site";
import ExternalLink from "./ExternalLink";

/** The three values in Ross's words, side by side from md. */
export default function ValuesRow() {
  return (
    <div className="grid border-t border-navy/15 md:grid-cols-3">
      {site.values.map((v, i) => {
        const d = site.valueDetails[v];
        return (
          <article
            key={v}
            aria-labelledby={`value-${v.toLowerCase()}`}
            className={`border-b border-navy/15 py-9 md:border-b-0 md:py-10 ${
              i === 0 ? "md:pr-8" : "md:border-l md:px-8"
            } ${i === site.values.length - 1 ? "md:pr-0" : ""}`}
          >
            <h3 id={`value-${v.toLowerCase()}`} className="flex items-center gap-3 text-[1.75rem] font-bold leading-tight tracking-[-0.02em]">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-teal" />
              {v}
            </h3>
            <p className="mt-4 text-slate">{d.text}</p>
            {d.link && (
              <ExternalLink href={d.link.href} className="link mt-5 inline-flex items-center gap-1.5">
                {d.link.label}
              </ExternalLink>
            )}
          </article>
        );
      })}
    </div>
  );
}
