"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SIGNUP_TYPES } from "@/lib/signup-types";

type Status = {
  state: "idle" | "sending" | "done" | "error";
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Delivery failed (not a validation problem): offer the campaign email instead. */
  offerEmail?: boolean;
};

const panel = "rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgb(15_53_84/0.06)] ring-1 ring-navy/[0.06] sm:p-10";

/**
 * Works with JavaScript (inline thank-you) and without it (plain form POST,
 * which lands on /get-involved/thanks).
 */
export default function SignupForm({
  defaultType = "volunteer",
  contactEmail,
}: {
  defaultType?: keyof typeof SIGNUP_TYPES;
  /** Shown if the form can't be delivered, so nobody hits a dead end. */
  contactEmail?: string;
}) {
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
      else
        setStatus({
          state: "error",
          error: j.error ?? "Something went wrong.",
          fieldErrors: j.fieldErrors,
          offerEmail: r.status >= 500,
        });
    } catch {
      setStatus({ state: "error", error: "Couldn't reach the server. Please try again.", offerEmail: true });
    }
  }

  if (status.state === "done") {
    return (
      <div role="status" className={panel}>
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-teal/10 text-2xl text-navy">
          ✓
        </span>
        <h2 className="mt-6 text-3xl font-bold tracking-[-0.01em]">Thank you!</h2>
        <p className="mt-3 text-slate">
          We got your note and someone from the campaign will be in touch soon.
          {type === "yard-sign" && " Your yard sign request is in the queue."}
        </p>
        <button type="button" className="btn btn-secondary mt-8" onClick={() => setStatus({ state: "idle" })}>
          Send another
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    fe[k] ? (
      <p id={`${k}-error`} className="text-[0.9375rem] font-semibold text-teal-ink">
        {fe[k]}
      </p>
    ) : null;
  const aria = (k: string) => (fe[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  return (
    <form action="/api/signup" method="post" onSubmit={onSubmit} className={`${panel} relative grid gap-8`} noValidate>
      <fieldset className="field">
        <legend className="mb-3">How would you like to help?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {Object.entries(SIGNUP_TYPES).map(([value, label]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3.5 text-base font-semibold ring-1 ring-inset ring-navy/15 transition-[box-shadow,background-color] hover:ring-navy/35 has-[:checked]:bg-teal/10 has-[:checked]:ring-2 has-[:checked]:ring-teal has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-ink"
            >
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="size-5 shrink-0 accent-[var(--color-teal)] focus-visible:outline-none"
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
        <p className="-mt-1 text-[0.9375rem] text-slate sm:col-span-2">An email or a phone number is required.</p>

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
          <input
            id="zip"
            name="zip"
            inputMode="numeric"
            autoComplete="postal-code"
            required
            maxLength={10}
            className="input"
            {...aria("zip")}
          />
          {err("zip")}
        </div>
        <div className="field sm:col-span-2">
          <label htmlFor="message">
            Anything else? <span className="font-normal text-slate">(optional)</span>
          </label>
          <textarea id="message" name="message" rows={4} className="input resize-y" />
        </div>
      </div>

      {/* Honeypot — hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="flex items-start gap-3 font-normal">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 size-5 shrink-0 accent-[var(--color-teal)]"
            {...aria("consent")}
          />
          <span className="text-base">
            It&apos;s OK for the campaign to contact me about this. See our{" "}
            <Link href="/privacy" className="link">
              privacy notice
            </Link>
            .
          </span>
        </label>
        {err("consent")}
      </div>

      {status.state === "error" && (
        <p role="alert" className="rounded-xl bg-teal/10 px-4 py-3 text-base font-semibold">
          {status.error}
          {status.offerEmail && contactEmail && (
            <>
              {" "}
              You can also email{" "}
              <a href={`mailto:${contactEmail}`} className="link">
                {contactEmail}
              </a>
              .
            </>
          )}
        </p>
      )}

      <div>
        <button type="submit" className="btn btn-lg btn-primary w-full sm:w-auto" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
