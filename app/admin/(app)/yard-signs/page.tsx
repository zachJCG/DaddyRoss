import type { Metadata } from "next";
import { addSign } from "@/app/admin/actions";
import SignActions, { NewSignFields, SignFields, signStatus } from "@/components/admin/SignActions";
import { PersonLink, Reach } from "@/components/admin/SignupItem";
import { card, h1, h2, input, quiet, secondary } from "@/components/admin/styles";
import { Pager, Tabs } from "@/components/admin/Tabs";
import { ActionForm, Field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import type { Params } from "@/lib/admin/contacts";
import { mapUrl, signCount, signPlace } from "@/lib/admin/format";

export const metadata: Metadata = { title: "Yard Signs" };

const PER_PAGE = 50;
const VIEWS = {
  deliver: { label: "To deliver", empty: "No signs waiting to go out." },
  out: { label: "In yards", empty: "No signs in yards yet." },
  back: { label: "Picked up", empty: "No signs picked up yet." },
} as const;
type View = keyof typeof VIEWS;

export default async function YardSigns({ searchParams }: { searchParams: Promise<Params> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const view: View = typeof params.show === "string" && Object.hasOwn(VIEWS, params.show) ? (params.show as View) : "deliver";
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(params.page)) || 1));

  const all = db.from("signups").select("*, contacts(do_not_contact)", { count: "exact" }).eq("type", "yard-sign");
  // Whoever has waited longest comes first. Everything else is latest first.
  const listed = {
    deliver: () => all.is("handled_at", null).order("created_at"),
    out: () => all.not("handled_at", "is", null).is("picked_up_at", null).order("handled_at", { ascending: false }),
    back: () => all.not("picked_up_at", "is", null).order("picked_up_at", { ascending: false }),
  }[view]();
  const [{ data, count, error }, totals] = await Promise.all([
    listed.order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    db.rpc("admin_totals").throwOnError(),
  ]);
  // Past the last page is just an empty page, not a fault.
  if (error && error.code !== "PGRST103") throw new Error(`Database error ${error.code}`);
  const t = totals.data as { signs_to_deliver: number; signs_out: number };
  const href = (v: View, n = 1) => {
    const q = new URLSearchParams({ ...(v !== "deliver" && { show: v }), ...(n > 1 && { page: String(n) }) }).toString();
    return `/admin/yard-signs${q && `?${q}`}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Yard Signs</h1>
        <a href="/admin/export/yard-signs.csv" className={secondary} download>
          Export
        </a>
      </div>
      <p className="mt-2 text-slate">
        <strong className="text-navy">{signCount(t.signs_to_deliver)}</strong> to deliver, <strong className="text-navy">{t.signs_out}</strong> in
        yards.
      </p>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className={`${card} xl:order-2`} aria-labelledby="add">
          <details>
            <summary className={`${h2} cursor-pointer`}>
              <span id="add">Add a request</span>
            </summary>
            <p className="mb-3 mt-2 text-sm text-slate">
              For people who ask in person. Requests from the website show up on their own. If they aren’t in contacts yet, they’ll be added.
            </p>
            <ActionForm action={addSign} submit="Add request" reset>
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name">
                  <input name="first_name" required maxLength={100} autoComplete="off" className={input} />
                </Field>
                <Field label="Last name">
                  <input name="last_name" maxLength={100} autoComplete="off" className={input} />
                </Field>
                <Field label="Phone" hint="(optional)" className="col-span-2">
                  <input name="phone" type="tel" maxLength={50} autoComplete="off" className={input} />
                </Field>
                <Field label="Email" hint="(optional)" className="col-span-2">
                  <input name="email" type="email" maxLength={200} autoComplete="off" className={input} />
                </Field>
              </div>
              <SignFields />
              <NewSignFields />
            </ActionForm>
          </details>
        </section>

        <div className="min-w-0">
          <Tabs
            label="Yard sign lists"
            items={(Object.keys(VIEWS) as View[]).map((v) => ({ href: href(v), label: VIEWS[v].label, on: v === view }))}
          />
          {!data?.length ? (
            <p className="mt-5 text-slate">{VIEWS[view].empty}</p>
          ) : (
            <ul className="mt-3 divide-y divide-navy/10 rounded-2xl bg-white ring-1 ring-navy/10">
              {data.map((s) => (
                <li key={s.id} className="px-4 py-3 text-[0.9375rem]">
                  <div className="flex items-baseline justify-between gap-4">
                    <PersonLink s={s} />
                    <span className="shrink-0 font-bold">{signCount(s.signs)}</span>
                  </div>
                  <p className="[overflow-wrap:anywhere]">
                    {[s.address, s.zip].filter(Boolean).join(", ")}{" "}
                    <a href={mapUrl(signPlace(s))} target="_blank" rel="noopener noreferrer" className={`${quiet} ml-1`}>
                      Map
                    </a>
                  </p>
                  <Reach s={s} />
                  {s.message && <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">“{s.message}”</p>}
                  <p className="text-sm text-slate">{signStatus(s)}</p>
                  <div className="mt-1.5">
                    <SignActions s={s} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pager page={page} more={(count ?? 0) > page * PER_PAGE} link={(n) => href(view, n)} />
        </div>
      </div>
    </>
  );
}
