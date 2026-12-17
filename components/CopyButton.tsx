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
      className="rounded-full border-2 border-navy/15 px-3 py-1 text-sm font-medium hover:border-river hover:text-river"
      aria-label={`Copy ${label ?? value}`}
    >
      <span aria-live="polite">{done ? "Copied" : value}</span>
    </button>
  );
}
