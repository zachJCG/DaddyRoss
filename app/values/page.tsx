import type { Metadata } from "next";
import { site } from "@/content/site";
import PageHeader from "@/components/PageHeader";
import Copy from "@/components/Copy";

export const metadata: Metadata = { title: "Values", description: `${site.valuesLine}: what Ross Widenor stands for.` };

export default function Values() {
  return (
    <>
      <PageHeader label="Values" title={site.values.join(" · ")} />
      {site.values.map((v, i) => {
        const d = site.valueDetails[v];
        return (
          <section key={v} id={v.toLowerCase()} className={`section scroll-mt-16 ${i % 2 ? "bg-white" : "bg-paper"}`}>
            <div className="wrap grid gap-8 md:grid-cols-[1fr_1.6fr]">
              <div>
                <p className="label">0{i + 1}</p>
                <h2 className="h2">{v}</h2>
              </div>
              <div>
                <Copy text={d.summary} className="lead" />
                {d.points.length > 0 && (
                  <>
                    <h3 className="mt-10 text-xl font-bold">What this means for Munroe Falls</h3>
                    <ul className="mt-4 grid gap-3">
                      {d.points.map((p) => (
                        <li key={p} className="flex gap-4">
                          <span aria-hidden="true" className="mt-[0.8em] h-[3px] w-6 shrink-0 rounded-full bg-teal" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
