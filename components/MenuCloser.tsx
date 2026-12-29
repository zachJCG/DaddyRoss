"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

type PopoverElement = HTMLElement & { hidePopover?: () => void };

function close(el: PopoverElement | null) {
  if (!el || typeof el.hidePopover !== "function") return;
  try {
    if (el.matches(":popover-open")) el.hidePopover();
  } catch {
    // Browsers without popover support never open it.
  }
}

/** True when the link opens another page here, on the tide, which then rises over the open menu. */
function tideComing(link: HTMLAnchorElement) {
  return (
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    link.target !== "_blank" &&
    link.origin === window.location.origin &&
    link.pathname !== window.location.pathname
  );
}

/**
 * Next.js keeps the header mounted between pages, so an open menu would stay
 * open over the new page. Close it when the route changes (back/forward included),
 * and right away for links that don't change the page.
 */
export default function MenuCloser({ id }: { id: string }) {
  const pathname = usePathname();

  // A layout effect, because plain effects wait for the page transition to finish.
  useLayoutEffect(() => {
    close(document.getElementById(id));
  }, [pathname, id]);

  useEffect(() => {
    const el = document.getElementById(id) as PopoverElement | null;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest("a");
      if (link && !tideComing(link)) close(el);
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [id]);

  return null;
}
