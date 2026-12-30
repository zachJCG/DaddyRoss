import Link from "next/link";
import { setDonation, setSignup } from "../actions";
import SignupItem, { PersonLink } from "@/components/admin/SignupItem";
import { alert, card, h1, h2, quiet } from "@/components/admin/styles";
import { Submit } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { addDays, day, fullName, money, signCount, today } from "@/lib/admin/format";

type Totals = Record<"contacts" | "raised_cents" | "donors" | "unthanked" | "open_tasks" | "new_signups" | "signs_to_deliver", number>;

export default async function Overview() {
  const { db, me } = await requireAdmin();
  const now = today();
  const [totals, signups, signs, gifts, tasks] = await Promise.all([
    db.rpc("admin_totals").throwOnError(),
    db
      .from("signups")
      .select("*, contacts(do_not_contact)", { count: "exact" })
      .neq("type", "yard-sign")
      .is("handled_at", null)
      .order("created_at", { ascending: false })
      .limit(5)
      .throwOnError(),
    db
      .from("signups")
      .select("*", { count: "exact" })
      .eq("type", "yard-sign")
      .is("handled_at", null)
      .order("created_at")
      .limit(5)
      .throwOnError(),
    db
      .from("donations")
      .select("id, amount_cents, donated_on, contact_id, contacts(first_name, last_name, email, phone, do_not_contact)")
      .is("thanked_at", null)
      .eq("refunded", false)
      .order("donated_on", { ascending: false })
      .limit(8)
      .throwOnError(),
    db
      .from("tasks")
      .select("id, title, due_on, assignee, board_columns!inner(is_done)")
      .eq("board_columns.is_done", false)
      .lte("due_on", addDays(now, 7))
      .order("due_on")
      .limit(10)
      .throwOnError(),
  ]);
  const t = totals.data as Totals;
  const tiles = [
    { label: "Raised", value: money(t.raised_cents), href: "/admin/donations" },
    { label: "Donors", value: t.donors, href: "/admin/donations?view=people" },
    { label: "Contacts", value: t.contacts, href: "/admin/contacts" },
    { label: "Open tasks", value: t.open_tasks, href: "/admin/board" },
  ];

  return (
    <>
      <h1 className={h1}>Hi, {me.name}</h1>

      <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((x) => (
          <li key={x.label}>
            <Link href={x.href} className={`${card} block hover:ring-navy/30`}>
              <span className="block text-sm font-semibold text-slate">{x.label}</span>
              <span className="mt-1 block text-[1.625rem] font-bold leading-tight sm:text-[2rem]">{x.value.toLocaleString("en-US")}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <div className="grid gap-6">
          <section className={card} aria-labelledby="signups">
            <h2 id="signups" className={h2}>
              New signups{t.new_signups > 0 && ` (${t.new_signups})`}
            </h2>
            {signups.data.length === 0 ? (
              <p className="mt-3 text-[0.9375rem] text-slate">All caught up. New people from the Get Involved form show up here.</p>
            ) : (
              <ul className="mt-2 divide-y divide-navy/10">
                {signups.data.map((s) => (
                  <SignupItem key={s.id} s={s} />
                ))}
              </ul>
            )}
            {signups.count! > signups.data.length && (
              <Link href="/admin/signups" className={`${quiet} mt-2 inline-block`}>
                See all {signups.count}
              </Link>
            )}
          </section>

          <section className={card} aria-labelledby="signs">
            <h2 id="signs" className={h2}>
              Yard signs to deliver{t.signs_to_deliver > 0 && ` (${t.signs_to_deliver})`}
            </h2>
            {signs.data.length === 0 ? (
              <p className="mt-3 text-[0.9375rem] text-slate">No signs waiting to go out.</p>
            ) : (
              <ul className="mt-2 divide-y divide-navy/10">
                {signs.data.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-[0.9375rem]">
                    <span className="min-w-0">
                      <PersonLink s={s} />{" "}
                      <span className="text-slate [overflow-wrap:anywhere]">
                        {s.address}
                        {s.signs > 1 && `, ${signCount(s.signs)}`}
                      </span>
                    </span>
                    <form action={setSignup.bind(null, s.id, "handled")}>
                      <Submit className={quiet}>Mark delivered</Submit>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/yard-signs" className={`${quiet} mt-2 inline-block`}>
              {signs.count! > signs.data.length ? `See all ${signs.count} requests` : "All yard signs"}
            </Link>
          </section>
        </div>

        <div className="grid gap-6">
          <section className={card} aria-labelledby="due">
            <h2 id="due" className={h2}>
              Due this week
            </h2>
            {tasks.data.length === 0 ? (
              <p className="mt-3 text-[0.9375rem] text-slate">Nothing due in the next 7 days.</p>
            ) : (
              <ul className="mt-2 divide-y divide-navy/10">
                {tasks.data.map((x) => (
                  <li key={x.id}>
                    <Link href={`/admin/board?task=${x.id}`} className="flex items-baseline justify-between gap-4 py-2.5 text-[0.9375rem] hover:text-teal-ink">
                      <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{x.title}</span>
                      <span className={`shrink-0 text-sm ${x.due_on! < now ? `font-bold ${alert}` : "text-slate"}`}>
                        {x.due_on! < now ? `Overdue, ${day(x.due_on!)}` : x.due_on === now ? "Today" : day(x.due_on!)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={card} aria-labelledby="thanks">
            <h2 id="thanks" className={h2}>
              Donors to thank{t.unthanked > 0 && ` (${t.unthanked})`}
            </h2>
            {gifts.data.length === 0 ? (
              <p className="mt-3 text-[0.9375rem] text-slate">Everyone has been thanked.</p>
            ) : (
              <ul className="mt-2 divide-y divide-navy/10">
                {gifts.data.map((g) => (
                  <li key={g.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-[0.9375rem]">
                    <span>
                      <Link href={`/admin/contacts/${g.contact_id}`} className="font-bold hover:text-teal-ink">
                        {fullName(g.contacts)}
                      </Link>{" "}
                      <span className="text-slate">
                        {money(g.amount_cents)}, {day(g.donated_on)}
                      </span>
                    </span>
                    <span className="flex items-center gap-4">
                      {g.contacts.email && !g.contacts.do_not_contact && (
                        <a href={`mailto:${g.contacts.email}?subject=${encodeURIComponent("Thank you")}`} className={quiet}>
                          Email
                        </a>
                      )}
                      <form action={setDonation.bind(null, g.id, "thanked")}>
                        <Submit className={quiet}>Mark thanked</Submit>
                      </form>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {t.unthanked > gifts.data.length && (
              <Link href="/admin/donations?show=unthanked" className={`${quiet} mt-2 inline-block`}>
                See all {t.unthanked}
              </Link>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
