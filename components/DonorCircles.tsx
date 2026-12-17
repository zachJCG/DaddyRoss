import { site, donateLink } from "@/content/site";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function DonorCircles() {
  return (
    <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {site.donorCircles.map((c) => (
        <li
          key={c.amount}
          className={`relative flex flex-col rounded-[20px] bg-paper p-6 pt-8 text-navy ${c.note ? "ring-[3px] ring-sun" : ""}`}
        >
          {c.note && (
            <span className="absolute -top-3 left-6 rounded-full bg-sun px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-navy">
              {c.note}
            </span>
          )}
          <span className="text-5xl font-bold leading-none">{usd(c.amount)}</span>
          <span className="mt-2 mb-5 min-h-[3.2em] font-medium leading-snug text-slate">{c.name}</span>
          <a
            className="btn btn-donate mt-auto w-full"
            href={donateLink(c)}
            aria-label={`Give ${usd(c.amount)}, join the ${c.name}`}
          >
            Give {usd(c.amount)}
          </a>
        </li>
      ))}
      <li className="flex flex-col rounded-[20px] border-2 border-foam/40 p-6 pt-8 text-white">
        <span className="text-3xl font-bold leading-tight">Other amount</span>
        <span className="mt-2 mb-5 min-h-[3.2em] leading-snug text-foam">Every dollar helps.</span>
        <a className="btn btn-donate mt-auto w-full" href={donateLink()}>
          Give
        </a>
      </li>
    </ul>
  );
}
