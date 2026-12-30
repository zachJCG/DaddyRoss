import type { Metadata } from "next";
import Link from "next/link";
import { h1, input, primary, quiet, secondary } from "@/components/admin/styles";
import { Icon } from "@/components/admin/icons";
import { requireAdmin } from "@/lib/admin/auth";
import { contactFilters, findContacts, SORTS, type Params } from "@/lib/admin/contacts";
import { fullName, money, phone, SUPPORT } from "@/lib/admin/format";

export const metadata: Metadata = { title: "Contacts" };

const PER_PAGE = 50;

export default async function Contacts({ searchParams }: { searchParams: Promise<Params> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const f = contactFilters(params);
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(params.page)) || 1));
  const [list, tags] = await Promise.all([
    findContacts(db, f).range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    db.rpc("contact_tags").throwOnError(),
  ]);
  // Past the last page is just an empty page, not a fault.
  if (list.error && list.error.code !== "PGRST103") throw new Error(`Database error ${list.error.code}`);
  const people = list.data ?? [];
  const total = list.count ?? 0;
  const filtered = Boolean(f.q || f.tag || f.support);
  const link = (extra: Record<string, string>) =>
    `?${new URLSearchParams(Object.entries({ ...f, ...extra }).filter(([k, v]) => v && !(k === "sort" && v === "name")))}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Contacts</h1>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/export/contacts.csv${link({})}`} className={secondary} download>
            Export
          </a>
          <Link href="/admin/contacts/new" className={primary}>
            <Icon name="plus" /> Add contact
          </Link>
        </div>
      </div>

      <form className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-[1fr_auto_auto_auto_auto]">
        <input
          type="search"
          name="q"
          defaultValue={f.q}
          key={f.q}
          placeholder="Name, email, phone or street"
          aria-label="Search contacts"
          className={`${input} col-span-2 lg:col-span-1`}
        />
        <select name="tag" aria-label="Tag" defaultValue={f.tag} key={`t${f.tag}`} className={input}>
          <option value="">Any tag</option>
          {tags.data.map((t) => (
            <option key={t.tag} value={t.tag}>
              {t.tag} ({t.uses})
            </option>
          ))}
        </select>
        <select name="support" aria-label="Support" defaultValue={f.support} key={`s${f.support}`} className={input}>
          <option value="">Any support</option>
          {Object.entries(SUPPORT).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select name="sort" aria-label="Sort by" defaultValue={f.sort} key={`o${f.sort}`} className={input}>
          {Object.entries(SORTS).map(([k, v]) => (
            <option key={k} value={k}>
              Sort: {v}
            </option>
          ))}
        </select>
        <button type="submit" className={secondary}>
          <Icon name="search" /> Search
        </button>
      </form>

      <p className="mt-4 text-sm text-slate" role="status">
        {total.toLocaleString("en-US")} {total === 1 ? "person" : "people"}
        {filtered && (
          <>
            {" "}
            match.{" "}
            <Link href="/admin/contacts" className={quiet}>
              Clear search
            </Link>
          </>
        )}
      </p>

      {people.length === 0 ? (
        !filtered && page === 1 && (
          <p className="mt-6 max-w-lg text-slate">
            No one here yet. People from the Get Involved form are added here on their own, and you can{" "}
            <Link href="/admin/contacts/new" className={quiet}>
              add someone by hand
            </Link>
            .
          </p>
        )
      ) : (
        <ul className="mt-3 divide-y divide-navy/10 overflow-hidden rounded-2xl bg-white ring-1 ring-navy/10">
          {people.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/contacts/${c.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 px-4 py-3 text-[0.9375rem] hover:bg-navy/[0.03] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,1.4fr)_5rem] md:items-center"
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">{fullName(c)}</span>
                  {(c.support || c.do_not_contact) && (
                    <span className="block truncate text-sm text-slate">
                      {[c.do_not_contact && "Do not contact", c.support && SUPPORT[c.support as keyof typeof SUPPORT]].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </span>
                <span className="row-start-2 min-w-0 text-sm text-slate md:row-start-auto">
                  <span className="block truncate">{c.email ?? (c.phone && phone(c.phone)) ?? c.address}</span>
                  {c.email && c.phone && <span className="block truncate">{phone(c.phone)}</span>}
                </span>
                <span className="col-span-2 flex flex-wrap gap-1 max-md:mt-1 max-md:empty:hidden md:col-span-1">
                  {c.tags?.map((t) => (
                    <span key={t} className="max-w-full truncate rounded-full bg-teal/12 px-2.5 py-0.5 text-[0.8125rem] font-semibold text-teal-ink">
                      {t}
                    </span>
                  ))}
                </span>
                <span className="col-start-2 row-start-1 text-right font-semibold tabular-nums md:col-start-auto md:row-start-auto">
                  {c.gifts ? money(c.total_cents!) : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {(page > 1 || total > page * PER_PAGE) && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4 text-sm">
          {page > 1 ? (
            <Link href={link({ page: String(page - 1) })} className={secondary}>
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-slate">
            Page {page} of {Math.max(1, Math.ceil(total / PER_PAGE))}
          </span>
          {total > page * PER_PAGE ? (
            <Link href={link({ page: String(page + 1) })} className={secondary}>
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
