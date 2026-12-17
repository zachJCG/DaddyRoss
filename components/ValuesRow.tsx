import Link from "next/link";
import { site } from "@/content/site";
import Copy from "./Copy";

export default function ValuesRow() {
  return (
    <ol className="mt-10 grid gap-6 md:grid-cols-3">
      {site.values.map((v, i) => (
        <li key={v} className="card border-t-[6px] border-teal">
          <span className="block font-medium tracking-[0.2em] text-river" aria-hidden="true">
            0{i + 1}
          </span>
          <h3 className="mt-3 text-[1.75rem] font-bold leading-tight">
            <Link href={`/values#${v.toLowerCase()}`} className="hover:text-river">
              {v}
            </Link>
          </h3>
          <Copy text={site.valueDetails[v].summary} className="mt-3 text-slate" />
        </li>
      ))}
    </ol>
  );
}
