import { site } from "@/content/site";

export default function Experience() {
  return (
    <ol className="mt-10 grid items-start gap-6 lg:grid-cols-3">
      {site.experience.map((e, i) => (
        <li key={e.role} className="card relative border-t-[6px] border-teal">
          <span className="text-sm font-medium uppercase tracking-[0.2em] text-river">
            {String(i + 1).padStart(2, "0")} · {e.when}
          </span>
          <h3 className="mt-2 text-2xl font-bold leading-tight">{e.role}</h3>
          <ul className="mt-4 grid gap-3">
            {e.points.map((p) => (
              <li key={p} className="flex gap-3 text-base text-slate">
                <span aria-hidden="true" className="mt-[0.75em] h-[3px] w-4 shrink-0 rounded-full bg-teal" />
                {p}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
