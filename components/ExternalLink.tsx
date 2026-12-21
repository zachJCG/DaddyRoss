import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "./icons";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  /** Show the ↗ arrow. Screen readers always hear "opens in a new tab". */
  arrow?: boolean;
};

/**
 * Links that leave the site (ActBlue, Substack) open in a new tab, so visitors
 * keep their place here.
 */
export default function ExternalLink({ href, children, arrow = true, ...rest }: Props) {
  return (
    <a href={href} target="_blank" rel="noopener" {...rest}>
      {children}
      {arrow && <ArrowUpRight className="nudge nudge-up shrink-0" />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
