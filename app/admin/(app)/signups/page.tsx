import type { Metadata } from "next";
import Link from "next/link";
import SignupItem from "@/components/admin/SignupItem";
import { h1, quiet, secondary } from "@/components/admin/styles";
import { Pager, Tabs } from "@/components/admin/Tabs";
import { requireAdmin } from "@/lib/admin/auth";
import type { Params } from "@/lib/admin/contacts";

export const metadata: Metadata = { title: "Signups" };

const PER_PAGE = 50;
const VIEWS = { new: "New", volunteer: "Volunteers", host: "Hosts", updates: "Updates", all: "All" } as const;
type View = keyof typeof VIEWS;

export default async function Signups({ searchParams }: { searchParams: Promise<Params> }) {
  const { db } = await requireAdmin();
  const params = await searchParams;
  const view: View = typeof params.show === "string" && Object.hasOwn(VIEWS, params.show) ? (params.show as View) : "new";
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(params.page)) || 1));

  let query = db
    .from("signups")
    .select("*, contacts(do_not_contact)", { count: "exact" })
    .neq("type", "yard-sign")
    .order("created_at", { ascending: false })
    .order("id")
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (view === "new") query = query.is("handled_at", null);
  else if (view !== "all") query = query.eq("type", view);
  const [{ data, count, error }, totals] = await Promise.all([query, db.rpc("admin_totals").throwOnError()]);
  // Past the last page is just an empty page, not a fault.
  if (error && error.code !== "PGRST103") throw new Error(`Database error ${error.code}`);
  const total = count ?? 0;
  const waiting = (totals.data as { new_signups: number }).new_signups;
  const href = (v: View, n = 1) => {
    const q = new URLSearchParams({ ...(v !== "new" && { show: v }), ...(n > 1 && { page: String(n) }) }).toString();
    return `/admin/signups${q && `?${q}`}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Signups</h1>
        <a href="/admin/export/signups.csv" className={secondary} download>
          Export
        </a>
      </div>
      <p className="mb-5 mt-2 max-w-2xl text-slate">
        Everyone who fills out the Get Involved form lands here and in Contacts. Yard sign requests go to{" "}
        <Link href="/admin/yard-signs" className={quiet}>
          Yard Signs
        </Link>
        .
      </p>

      <Tabs
        label="Signup lists"
        items={(Object.keys(VIEWS) as View[]).map((v) => ({
          href: href(v),
          label: v === "new" && waiting ? `New (${waiting})` : VIEWS[v],
          on: v === view,
        }))}
      />

      {!data?.length ? (
        <p className="mt-5 text-slate">{view === "new" ? "All caught up." : "No one here yet."}</p>
      ) : (
        <ul className="mt-3 divide-y divide-navy/10 rounded-2xl bg-white px-4 ring-1 ring-navy/10">
          {data.map((s) => (
            <SignupItem key={s.id} s={s} canDelete />
          ))}
        </ul>
      )}
      <Pager page={page} more={total > page * PER_PAGE} link={(n) => href(view, n)} />
    </>
  );
}
