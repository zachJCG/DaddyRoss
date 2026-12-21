import { site } from "@/content/site";

/** "Paid for by…" in a box. Shown in the footer of every page. */
export default function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`inline-block self-start rounded-md border border-current px-3 py-1.5 text-sm leading-snug ${className}`}>
      {site.disclaimer}
    </p>
  );
}
