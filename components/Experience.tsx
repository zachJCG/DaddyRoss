import { site } from "@/content/site";

/** Ross's path to Council, oldest first. Vertical timeline on phones, three columns from lg. */
export default function Experience() {
  return (
    <ol className="timeline grid gap-y-10 lg:grid-cols-3 lg:gap-x-10">
      {site.experience.map((e) => (
        <li key={e.role}>
          <p className="text-[0.9375rem] font-semibold text-teal-ink">{e.when}</p>
          <h3 className="h3 mt-1">{e.role}</h3>
          <ul className="mt-4 grid list-disc gap-2.5 pl-5 text-base text-slate marker:text-teal">
            {e.points.map((p) => (
              <li key={p} className="pl-1">
                {p}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
