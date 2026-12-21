"use client";

import { useEffect } from "react";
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

/**
 * Next.js keeps the header mounted between pages, so an open menu would stay
 * open over the new page. Close it as soon as a link in it is tapped, and again
 * whenever the route changes (back/forward included).
 */
export default function MenuCloser({ id }: { id: string }) {
  const pathname = usePathname();

  useEffect(() => {
    close(document.getElementById(id));
  }, [pathname, id]);

  useEffect(() => {
    const el = document.getElementById(id) as PopoverElement | null;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest("a")) close(el);
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [id]);

  return null;
}
