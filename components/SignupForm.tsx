"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SIGNUP_TYPES } from "@/lib/signup-types";

type Status = { state: "idle" | "sending" | "done" | "error"; error?: string; fieldErrors?: Record<string, string> };

/**
 * Works with JavaScript (inline thank-you) and without it (plain form POST,
 * which lands on /get-involved/thanks).
 */
export default function SignupForm({ defaultType = "volunteer" }: { defaultType?: keyof typeof SIGNUP_TYPES }) {
  const [type, setType] = useState<string>(defaultType);
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const fe = status.fieldErrors ?? {};

  // Allow deep links like /get-involved?type=yard-sign
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && t in SIGNUP_TYPES) setType(t);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, unknown> = Object.fromEntries(fd.entries());
    data.consent = fd.get("consent") === "on";
    setStatus({ state: "sending" });
    try {
      const r = await fetch("/api/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) setStatus({ state: "done" });
      else setStatus({ state: "error", error: j.error ?? "Something went wrong.", fieldErrors: j.fieldErrors });
    } catch {
      setStatus({ state: "error", error: "Couldn't reach the server. Please try again." });
    }
  }

  if (status.state === "done") {
    return (
      <div role="status" className="card border-t-[6px] border-teal">
        <h2 className="text-3xl font-bold">Thank you!</h2>
        <p className="mt-3 text-slate">
          We got your note and someone from the campaign will be in touch soon.
          {type === "yard-sign" && " Your yard sign request is in the queue."}
        </p>
        <button type="button" className="btn btn-outline-navy mt-6" onClick={() => setStatus({ state: "idle" })}>
          Send another
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    fe[k] ? (
      <p id={`${k}-error`} className="text-base font-medium text-river">
        {fe[k]}
      </p>
    ) : null;
  const aria = (k: string) => (fe[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  return (
    <form action="/api/signup" method="post" onSubmit={onSubmit} className="card grid gap-6" noValidate>
      <fieldset className="field">
        <legend className="mb-2">How would you like to help?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(SIGNUP_TYPES).map(([value, label]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-navy/15 px-4 py-3 font-medium has-[:checked]:border-teal has-[:checked]:bg-foam/40"
            >
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="h-5 w-5 accent-[var(--color-teal)]"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="firstName">First name</label>
          <input id="firstName" name="firstName" autoComplete="given-name" required className="input" {...aria("firstName")} />
          {err("firstName")}
        </div>
        <div className="field">
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" name="lastName" autoComplete="family-name" required className="input" {...aria("lastName")} />
          {err("lastName")}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" {...aria("email")} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="input" {...aria("phone")} />
          {err("phone")}
        </div>
        <p className="-mt-2 text-base text-slate sm:col-span-2">An email or a phone number is required.</p>

        <div className="field sm:col-span-2">
          <label htmlFor="address">
            Street address{" "}
            <span className="font-normal text-slate">(required for yard signs; must be in Munroe Falls)</span>
          </label>
          <input id="address" name="address" autoComplete="street-address" className="input" {...aria("address")} />
          {err("address")}
        </div>
        <div className="field">
          <label htmlFor="zip">ZIP code</label>
          <input id="zip" name="zip" inputMode="numeric" autoComplete="postal-code" required maxLength={10} className="input" {...aria("zip")} />
          {err("zip")}
        </div>
        <div className="field sm:col-span-2">
          <label htmlFor="message">
            Anything else? <span className="font-normal text-slate">(optional)</span>
          </label>
          <textarea id="message" name="message" rows={4} className="input" />
        </div>
      </div>

      {/* Honeypot — hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="flex items-start gap-3 font-normal">
          <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-teal)]" {...aria("consent")} />
          <span>
            It&apos;s OK for the campaign to contact me about this. See our{" "}
            <Link href="/privacy" className="font-medium text-river underline underline-offset-2">privacy notice</Link>.
          </span>
        </label>
        {err("consent")}
      </div>

      {status.state === "error" && (
        <p role="alert" className="rounded-xl bg-foam/50 px-4 py-3 font-medium">
          {status.error}
        </p>
      )}

      <div>
        <button type="submit" className="btn btn-navy" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
