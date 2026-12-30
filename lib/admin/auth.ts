import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase";

export type Admin = { email: string; name: string };

/** No login, or an expired one. Anything else is a real problem worth showing. */
const SIGNED_OUT = new Set(["42501", "PGRST301", "PGRST302", "PGRST303"]);

/** The signed-in admin, or undefined for a login that isn't on the list. */
export const currentAdmin = cache(async () => {
  const db = await userClient();
  const { data, error } = await db.rpc("admins");
  if (error && !SIGNED_OUT.has(error.code)) throw new Error(`Database error ${error.code || "(no answer)"}`);
  const team: Admin[] = (data ?? []).map(({ email, name }) => ({ email, name }));
  const me = data?.find((a) => a.is_me);
  return me ? { db, me: { email: me.email, name: me.name } as Admin, team } : undefined;
});

/** Call first in every admin page and action. */
export async function requireAdmin() {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
