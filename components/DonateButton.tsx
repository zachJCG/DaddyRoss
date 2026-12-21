import { site } from "@/content/site";
import ExternalLink from "./ExternalLink";

/** The Sun donate button. Opens ActBlue in a new tab. */
export default function DonateButton({
  size,
  className = "",
  label = "Donate",
  arrow = true,
}: {
  size?: "sm" | "lg";
  className?: string;
  label?: string;
  /** The ↗ new-tab arrow. Screen readers hear "opens in a new tab" either way. */
  arrow?: boolean;
}) {
  const sizeClass = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";
  return (
    <ExternalLink href={site.donateUrl} arrow={arrow} className={`btn btn-donate ${sizeClass} ${className}`}>
      {label}
    </ExternalLink>
  );
}
