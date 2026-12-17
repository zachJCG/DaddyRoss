import { site } from "@/content/site";

export default function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`inline-block border border-current px-3.5 py-1.5 text-sm leading-snug ${className}`}>
      {site.disclaimer}
    </p>
  );
}
