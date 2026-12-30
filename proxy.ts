import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { authCookie, supabaseEnv } from "@/lib/supabase-env";

/**
 * Runs before every /admin page: keeps the login fresh and sends signed-out
 * visitors to the sign-in page. This is only the front door. Every page and action
 * checks again (requireAdmin), and the database refuses anyone who isn't an admin.
 */
export async function proxy(request: NextRequest) {
  const env = supabaseEnv();
  const atLogin = request.nextUrl.pathname === "/admin/login";
  let response = NextResponse.next({ request });
  let signedIn = false;

  if (env) {
    const supabase = createServerClient(env.url, env.key, {
      cookieOptions: authCookie,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, headers) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    });
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  }

  // Actions (POST) go through, so they can send people to sign in themselves.
  if (!signedIn && !atLogin && request.method === "GET") {
    const url = new URL("/admin/login", request.url);
    if (request.nextUrl.pathname !== "/admin") url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    response = redirect;
  }

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
