import { NextResponse, type NextRequest } from "next/server";
import { signupSchema, SIGNUP_TYPES, type Signup } from "@/lib/signup";

// Simple per-IP rate limit: 5 submissions per 10 minutes per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

async function readBody(req: NextRequest): Promise<{ data: Record<string, unknown>; isForm: boolean }> {
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("application/json")) return { data: await req.json(), isForm: false };
  const fd = await req.formData();
  const data: Record<string, unknown> = Object.fromEntries(
    [...fd.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]),
  );
  data.consent = data.consent === "on" || data.consent === "true";
  return { data, isForm: true };
}

async function deliver(s: Signup, id: string) {
  const provider = process.env.SIGNUP_PROVIDER;
  const payload = { id, submittedAt: new Date().toISOString(), typeLabel: SIGNUP_TYPES[s.type], ...s };

  if (provider === "webhook") {
    const url = process.env.SIGNUP_WEBHOOK_URL;
    if (!url) throw new Error("SIGNUP_WEBHOOK_URL not set");
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
    return;
  }

  if (provider === "resend") {
    const key = process.env.RESEND_API_KEY;
    const to = process.env.SIGNUP_NOTIFY_EMAIL;
    if (!key || !to) throw new Error("RESEND_API_KEY or SIGNUP_NOTIFY_EMAIL not set");
    const from = process.env.SIGNUP_FROM_EMAIL ?? "Ross Widenor Site <onboarding@resend.dev>";
    const lines = [
      `Type: ${payload.typeLabel}`,
      `Name: ${s.firstName} ${s.lastName}`,
      `Email: ${s.email ?? "—"}`,
      `Phone: ${s.phone ?? "—"}`,
      `Address: ${s.address ?? "—"}`,
      `ZIP: ${s.zip}`,
      `Message: ${s.message ?? "—"}`,
      `Request ID: ${id}`,
    ];
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((t) => t.trim()),
        reply_to: s.email,
        subject: `New signup: ${payload.typeLabel} — ${s.firstName} ${s.lastName}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error(`resend ${r.status}`);
    return;
  }

  throw new Error("SIGNUP_PROVIDER not configured");
}

export async function POST(req: NextRequest) {
  const id = crypto.randomUUID();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  let body: Awaited<ReturnType<typeof readBody>>;
  try {
    body = await readBody(req);
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const done = () =>
    body.isForm
      ? NextResponse.redirect(new URL("/get-involved/thanks", req.url), 303)
      : NextResponse.json({ ok: true, id });

  // Honeypot: real people never fill this hidden field. Pretend success.
  if (typeof body.data.company === "string" && body.data.company.length > 0) return done();

  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many submissions. Please try again in a few minutes." }, { status: 429 });
  }

  const parsed = signupSchema.safeParse(body.data);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, { status: 422 });
  }

  try {
    await deliver(parsed.data, id);
  } catch (e) {
    // Log only the request ID and a non-personal reason.
    console.error(`signup ${id} failed: ${(e as Error).message}`);
    return NextResponse.json(
      { ok: false, error: "We couldn't send that just now. Please try again later.", id },
      { status: 503 },
    );
  }
  console.log(`signup ${id} ok`);
  return done();
}
