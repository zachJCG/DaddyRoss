"use client";
import { useState } from "react";

export default function CopyButton({ value, label }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {}
      }}
      className="rounded-full px-3 py-1 text-sm font-semibold tabular-nums ring-1 ring-inset ring-navy/15 transition-colors hover:text-teal-ink hover:ring-teal-ink"
      aria-label={`Copy ${label ?? value}`}
    >
      <span aria-live="polite">{done ? "Copied" : value}</span>
    </button>
  );
}
