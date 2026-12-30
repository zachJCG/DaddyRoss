"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signupSchema, SIGNUP_TYPES } from "@/lib/signup";
import { signupEmail } from "@/lib/signup-email";

type Status =
  | { state: "idle" }
  | { state: "error"; fieldErrors: Record<string, string> }
  /** saved: undefined while the campaign's copy is on its way, then whether it arrived. */
  | { state: "opened"; email: ReturnType<typeof signupEmail>; saved?: boolean };

const panel = "rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgb(15_53_84/0.06)] ring-1 ring-navy/[0.06] sm:p-10";

/**
 * Saves the visitor's details for the campaign (they show up in /admin) and opens
 * an email to Ross in their own email app, filled in from the form. If saving
 * fails, the email still gets it there. Without JavaScript, the browser opens a
 * plainer version itself from the form's mailto action.
 */
export default function SignupForm({
  defaultType = "volunteer",
  contactEmail,
}: {
  defaultType?: keyof typeof SIGNUP_TYPES;
  /** The inbox the email is addressed to. */
  contactEmail: string;
}) {
  const [type, setType] = useState<string>(defaultType);
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [copied, setCopied] = useState(false);
  // Until our own checks can run, leave the browser's required-field checks on.
  const [hydrated, setHydrated] = useState(false);
  const opened = useRef<HTMLDivElement>(null);
  const fe = status.state === "error" ? status.fieldErrors : {};

  // Allow deep links like /get-involved?type=yard-sign
  useEffect(() => {
    setHydrated(true);
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && t in SIGNUP_TYPES) setType(t);
  }, []);

  useEffect(() => {
    if (status.state === "opened") opened.current?.scrollIntoView({ block: "nearest" });
  }, [status]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = signupSchema.safeParse({ ...Object.fromEntries(fd), consent: fd.get("consent") === "on" });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
      setStatus({ state: "error", fieldErrors });
      return;
    }
    const email = signupEmail(contactEmail, parsed.data);
    setCopied(false);
    setStatus({ state: "opened", email });
    // keepalive: the request finishes even if the email app takes over the tab.
    fetch("/api/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(parsed.data),
      keepalive: true,
    })
      .then((r) => r.ok)
      .catch(() => false)
      .then((saved) => setStatus((s) => (s.state === "opened" && s.email === email ? { ...s, saved } : s)));
    window.location.href = email.mailto;
  }

  const err = (k: string) =>
    fe[k] ? (
      <p id={`${k}-error`} className="text-[0.9375rem] font-semibold text-teal-ink">
        {fe[k]}
      </p>
    ) : null;
  const aria = (k: string, note?: string) => ({
    "aria-invalid": fe[k] ? true : undefined,
    "aria-describedby": [fe[k] && `${k}-error`, note].filter(Boolean).join(" ") || undefined,
  });
  // Screen readers get "required" from the input itself, or from the note for email and phone.
  const star = (
    <span aria-hidden="true" className="text-teal-ink">
      {" "}
      *
    </span>
  );

  return (
    <form
      action={`mailto:${contactEmail}?subject=${encodeURIComponent("I'd like to get involved")}`}
      method="post"
      encType="text/plain"
      onSubmit={onSubmit}
      // The opened email no longer matches once a field changes.
      onChange={() => status.state === "opened" && setStatus({ state: "idle" })}
      className={`${panel} grid gap-8`}
      noValidate={hydrated}
    >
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
          <label htmlFor="firstName">First name{star}</label>
          <input id="firstName" name="firstName" autoComplete="given-name" required className="input" {...aria("firstName")} />
          {err("firstName")}
        </div>
        <div className="field">
          <label htmlFor="lastName">Last name{star}</label>
          <input id="lastName" name="lastName" autoComplete="family-name" required className="input" {...aria("lastName")} />
          {err("lastName")}
        </div>
        <div className="field">
          <label htmlFor="email">Email{star}</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" {...aria("email", "contact-note")} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone{star}</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="input" {...aria("phone", "contact-note")} />
          {err("phone")}
        </div>
        <p id="contact-note" className="-mt-1 text-[0.9375rem] text-slate sm:col-span-2">
          * Required. For email and phone, you only need to fill in one.
        </p>

        <div className="field sm:col-span-2">
          <label htmlFor="address">
            Street address{" "}
            <span className="font-normal text-slate">(required for yard signs; must be in Munroe Falls)</span>
          </label>
          <input id="address" name="address" autoComplete="street-address" className="input" {...aria("address")} />
          {err("address")}
        </div>
        <div className="field">
          <label htmlFor="zip">ZIP code{star}</label>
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
          {/* Windows won't open an email link past about 2,000 characters; there's room for more in the email itself. */}
          <textarea id="message" name="message" rows={4} maxLength={800} className="input resize-y" />
        </div>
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
            It’s OK for the campaign to contact me about this. See our{" "}
            <Link href="/privacy" className="link">
              privacy notice
            </Link>
            .{star}
          </span>
        </label>
        {err("consent")}
      </div>

      {status.state === "error" && (
        <p role="alert" className="rounded-xl bg-teal/10 px-4 py-3 text-base font-semibold">
          Please check the highlighted fields.
        </p>
      )}

      <div>
        <button type="submit" className="btn btn-lg btn-primary w-full sm:w-auto">
          Send to Ross
        </button>
        <p className="mt-3 text-[0.9375rem] text-slate">
          This sends your details to the campaign and opens an email to Ross with them filled in.
        </p>
      </div>

      <div role="status" ref={opened} className="scroll-mb-6 empty:hidden">
        {status.state === "opened" && (
          <div className="rounded-xl bg-teal/10 p-5 sm:p-6">
            {status.saved ? (
              <>
                <h2 className="text-xl font-bold">Thank you! We have your details</h2>
                <p className="mt-2 text-base">
                  Someone from the campaign will be in touch. An email to Ross should be open too. Send it if you’d like him to hear from
                  you directly, or close it.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold">{status.saved === false ? "One more step: press send" : "Sending…"}</h2>
                <p className="mt-2 text-base">Your email to Ross should be open now.{status.saved === false && " Once you send it, you’re all set."}</p>
              </>
            )}
            <p className="mt-4 text-base">
              Nothing opened? {status.saved ? "You’re all set, or you can" : "Copy your note and"} send it to{" "}
              <a href={status.email.mailto} className="link [overflow-wrap:anywhere]">
                {contactEmail}
              </a>
              , or use Gmail.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={status.email.gmail} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open in Gmail
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const { text } = status.email;
                  navigator.clipboard.writeText(text).then(() => setCopied(true), () => {});
                }}
              >
                {copied ? "Copied" : "Copy my note"}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
