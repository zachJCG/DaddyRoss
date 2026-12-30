import type { CookieOptions } from "@supabase/ssr";

/** Where the campaign database is. Undefined until both values are set in Vercel. */
export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : undefined;
}

/** The admin login. Only sent to /admin, and page scripts can't read it. */
export const authCookie: CookieOptions = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
