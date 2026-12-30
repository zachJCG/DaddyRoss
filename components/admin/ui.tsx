"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { unstable_rethrow } from "next/navigation";
import type { Result } from "@/app/admin/actions";
import { alert, btn, input, primary, quiet } from "./styles";

export function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`grid content-start gap-1 text-sm font-semibold ${className}`}>
      <span>
        {label}
        {hint && <span className="font-normal text-slate"> {hint}</span>}
      </span>
      {children}
    </label>
  );
}

/** A small button that runs an action on its own, like "Mark thanked". */
export function Submit({ children, busy = "Saving…", className = primary }: { children: ReactNode; busy?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? busy : children}
    </button>
  );
}

/** Turns a dropped connection into a message, and lets Next's own redirects through. */
export function offline(e: unknown): Result {
  unstable_rethrow(e);
  return { ok: false, message: "We couldn't reach the server. Please try again.", at: Date.now() };
}

export function Message({ result }: { result: Result }) {
  return (
    <p role={result && !result.ok ? "alert" : "status"} className={`text-sm font-semibold empty:hidden ${result?.ok ? "text-teal-ink" : alert}`}>
      {result?.message}
    </p>
  );
}

/**
 * A form that shows what the server said. `reset` clears it once saved, for
 * forms that add things. What was typed is kept when something is wrong.
 */
export function ActionForm({
  action,
  submit,
  reset = false,
  onDone,
  className = "grid gap-3",
  extra,
  children,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  submit: string;
  reset?: boolean;
  onDone?: () => void;
  className?: string;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<Result>(null);
  const [pending, start] = useTransition();

  return (
    <form
      ref={form}
      className={className}
      // Not `action={...}`: React would clear the fields even when the save fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        start(async () => {
          const r = await action(null, data).catch(offline);
          setResult(r);
          if (!r?.ok) return;
          if (reset) form.current?.reset();
          onDone?.();
        });
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Saving…" : submit}
        </button>
        {extra}
        <Message result={pending ? null : result} />
      </div>
    </form>
  );
}

/** Asks once more before deleting. */
export function DeleteButton({
  action,
  label = "Delete",
  confirm,
  onDone,
}: {
  action: () => Promise<Result>;
  label?: string;
  confirm: string;
  onDone?: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [pending, start] = useTransition();
  const yes = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (asking) yes.current?.focus();
  }, [asking]);

  if (!asking)
    return (
      <span className="inline-flex flex-wrap items-center gap-3">
        <button type="button" className={`${quiet} ${alert} decoration-[#A3341F]/35`} onClick={() => (setResult(null), setAsking(true))}>
          {label}
        </button>
        <Message result={result} />
      </span>
    );
  return (
    <span className="inline-flex flex-wrap items-center gap-3 text-sm">
      <span className="font-semibold">{confirm}</span>
      <button
        ref={yes}
        type="button"
        disabled={pending}
        className={`${btn} min-h-9 bg-[#A3341F] px-3 text-sm text-white`}
        onClick={() =>
          start(async () => {
            const r = await action().catch(offline);
            setAsking(false);
            setResult(r);
            if (r?.ok) onDone?.();
          })
        }
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" className={quiet} onClick={() => setAsking(false)}>
        Keep it
      </button>
    </span>
  );
}

/** Sign-in works before the page's scripts have loaded, so it uses a real form action. */
export function SignInForm({ action, next }: { action: (prev: Result, form: FormData) => Promise<Result>; next?: string }) {
  const [result, run] = useActionState(action, null);
  return (
    <form action={run} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email">
        <input name="email" type="email" autoComplete="username" required autoFocus className={input} />
      </Field>
      <Field label="Password">
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </Field>
      <Submit busy="Signing in…" className={`${primary} min-h-12 w-full`}>
        Sign in
      </Submit>
      <Message result={result} />
    </form>
  );
}
