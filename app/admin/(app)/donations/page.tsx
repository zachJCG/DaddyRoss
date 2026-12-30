import type { Metadata } from "next";
import Link from "next/link";
import { addDonationFrom } from "@/app/admin/actions";
import GiftActions from "@/components/admin/GiftActions";
import GiftFields from "@/components/admin/GiftFields";
import { card, h1, h2, input, quiet, secondary } from "@/components/admin/styles";
import { ActionForm, Field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import type { Params } from "@/lib/admin/contacts";
import { day, fullName, money, today } from "@/lib/admin/format";

export const metadata: Metadata = { title: "Donations" };

const PER_PAGE = 50;

export default async function Donations({ searchParams }: { searchParams: Promise<Params> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const byPerson = params.view === "people";
  const unthanked = params.show === "unthanked" && !byPerson;
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(params.page)) || 1));
  const range = [(page - 1) * PER_PAGE, page * PER_PAGE - 1] as const;

  let giftQuery = db
    .from("donations")
    .select("*, contacts(first_name, last_name, email, phone)", { count: "exact" })
    .order("donated_on", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id")
    .range(...range);
  if (unthanked) giftQuery = giftQuery.is("thanked_at", null).eq("refunded", false);

  const [totals, gifts, donors] = await Promise.all([
    db.rpc("admin_totals").throwOnError(),
    byPerson ? null : giftQuery,
    byPerson
      ? db
          .from("contact_list")
          .select("id, first_name, last_name, email, phone, total_cents, gifts, last_gift_on", { count: "exact" })
          .gt("gifts", 0)
          .order("total_cents", { ascending: false })
          .order("last_name")
          .order("id")
          .range(...range)
      : null,
  ]);
  const problem = gifts?.error ?? donors?.error;
  if (problem && problem.code !== "PGRST103") throw new Error(`Database error ${problem.code}`);
  const count = (gifts ?? donors)?.count ?? 0;
  const t = totals.data as { raised_cents: number; donors: number; unthanked: number };

  const tab = (href: string, label: string, on: boolean) => (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`rounded-full px-3.5 py-2 text-sm font-bold leading-none ${on ? "bg-navy text-white" : "text-navy hover:bg-navy/5"}`}
    >
      {label}
    </Link>
  );
  const pageLink = (n: number) =>
    `?${new URLSearchParams({ ...(byPerson && { view: "people" }), ...(unthanked && { show: "unthanked" }), page: String(n) })}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Donations</h1>
        <div className="flex flex-wrap gap-2">
          <a href="/admin/export/donations.csv" className={secondary} download>
            Export
          </a>
          <Link href="/admin/import?what=donations" className={secondary}>
            Import from ActBlue
          </Link>
        </div>
      </div>
      <p className="mt-2 text-slate">
        <strong className="text-navy">{money(t.raised_cents)}</strong> from {t.donors} {t.donors === 1 ? "donor" : "donors"}, not counting refunds.
      </p>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className={`${card} xl:order-2`} aria-labelledby="add">
          <details open={count === 0 || undefined} className="group">
            <summary className={`${h2} cursor-pointer`}>
              <span id="add">Add a donation</span>
            </summary>
            <p className="mb-3 mt-2 text-sm text-slate">For checks and cash. If the donor isn’t in contacts yet, they’ll be added.</p>
            <ActionForm action={addDonationFrom} submit="Add donation" reset>
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name">
                  <input name="first_name" required maxLength={100} autoComplete="off" className={input} />
                </Field>
                <Field label="Last name">
                  <input name="last_name" required maxLength={100} autoComplete="off" className={input} />
                </Field>
                <Field label="Email" hint="(optional)" className="col-span-2">
                  <input name="email" type="email" maxLength={200} autoComplete="off" className={input} />
                </Field>
              </div>
              <GiftFields today={today()} />
            </ActionForm>
          </details>
        </section>

        <div className="min-w-0">
          <nav aria-label="Donation lists" className="-ml-1 flex flex-wrap gap-1">
            {tab("/admin/donations", "All gifts", !byPerson && !unthanked)}
            {tab("/admin/donations?show=unthanked", `To thank (${t.unthanked})`, unthanked)}
            {tab("/admin/donations?view=people", "By person", byPerson)}
          </nav>

          {count === 0 ? (
            <p className="mt-5 text-slate">{unthanked ? "Everyone has been thanked." : "No donations here yet."}</p>
          ) : (
            <ul className="mt-3 divide-y divide-navy/10 rounded-2xl bg-white ring-1 ring-navy/10">
              {donors?.data?.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/contacts/${d.id}`} className="flex items-baseline justify-between gap-4 px-4 py-3 text-[0.9375rem] hover:bg-navy/[0.03]">
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{fullName(d)}</span>
                      <span className="text-sm text-slate">
                        {d.gifts} {d.gifts === 1 ? "gift" : "gifts"}, latest {day(d.last_gift_on!)}
                      </span>
                    </span>
                    <span className="font-bold tabular-nums">{money(d.total_cents!)}</span>
                  </Link>
                </li>
              ))}
              {gifts?.data?.map((g) => (
                <li key={g.id} className="px-4 py-3 text-[0.9375rem]">
                  <div className="flex items-baseline justify-between gap-4">
                    <Link href={`/admin/contacts/${g.contact_id}`} className="min-w-0 truncate font-bold hover:text-teal-ink">
                      {fullName(g.contacts)}
                    </Link>
                    <span className={`font-bold tabular-nums ${g.refunded ? "text-slate line-through" : ""}`}>{money(g.amount_cents)}</span>
                  </div>
                  <p className="text-sm text-slate [overflow-wrap:anywhere]">
                    {[day(g.donated_on), g.method, g.recurring && "recurring", g.refunded ? "refunded" : g.thanked_at && "thanked", g.note]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <div className="mt-1">
                    <GiftActions gift={g} />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {(page > 1 || count > page * PER_PAGE) && (
            <nav aria-label="Pages" className="mt-4 flex justify-between gap-4">
              {page > 1 ? (
                <Link href={pageLink(page - 1)} className={quiet}>
                  Previous
                </Link>
              ) : (
                <span />
              )}
              {count > page * PER_PAGE && (
                <Link href={pageLink(page + 1)} className={quiet}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
