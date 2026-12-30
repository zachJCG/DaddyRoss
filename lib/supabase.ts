import "server-only";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { authCookie, supabaseEnv } from "./supabase-env";

/**
 * The campaign database, acting as whoever is signed in. Everything runs on the
 * server; the browser never talks to the database itself. Make a new client per
 * request and never share it.
 */
export async function userClient() {
  const env = supabaseEnv();
  if (!env) throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not set");
  const jar = await cookies();
  return createServerClient<Database>(env.url, env.key, {
    cookieOptions: authCookie,
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Pages can't set cookies. proxy.ts has already refreshed the login by now.
        }
      },
    },
  });
}

/** Acts as the public website, which may add a signup and nothing else. */
export function websiteClient() {
  const env = supabaseEnv();
  if (!env) return undefined;
  return createClient<Database>(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false } });
}
