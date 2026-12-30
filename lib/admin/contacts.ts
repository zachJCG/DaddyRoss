import "server-only";

import type { userClient } from "@/lib/supabase";
import { SUPPORT } from "./format";

type Db = Awaited<ReturnType<typeof userClient>>;
export type Params = Record<string, string | string[] | undefined>;
export const SORTS = { name: "Name", newest: "Newest", given: "Most given", recent: "Latest gift" } as const;
export type ContactFilters = { q: string; tag: string; support: string; sort: keyof typeof SORTS };

export function contactFilters(p: Params): ContactFilters {
  const one = (k: string) => (typeof p[k] === "string" ? p[k].trim().slice(0, 100) : "");
  const sort = one("sort");
  return {
    q: one("q"),
    tag: one("tag"),
    support: one("support") in SUPPORT ? one("support") : "",
    sort: sort in SORTS ? (sort as keyof typeof SORTS) : "name",
  };
}

/** The contacts that match, in order. The page and the CSV export share this, so they always agree. */
export function findContacts(db: Db, f: ContactFilters) {
  let query = db.from("contact_list").select("*", { count: "exact" });
  // Every word has to appear somewhere: name, email, phone, street or city.
  for (const word of f.q.toLowerCase().split(/\s+/).filter(Boolean)) {
    query = query.ilike("search", `%${word.replace(/[\\%_]/g, "\\$&")}%`);
  }
  if (f.tag) query = query.contains("tags", [f.tag]);
  if (f.support) query = query.eq("support", f.support);
  if (f.sort === "newest") query = query.order("created_at", { ascending: false });
  if (f.sort === "given") query = query.order("total_cents", { ascending: false });
  if (f.sort === "recent") query = query.order("last_gift_on", { ascending: false, nullsFirst: false });
  return query.order("last_name").order("first_name").order("id");
}
