"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Plays the scroll reveals in app/motion.css. Each [data-rv] element is marked:
 *   wait: below the screen, not shown yet
 *   in:   on screen, plays its animation once
 *   done: already scrolled past (deep links) or already seen (`still`: Back), shown without animating
 * Without JavaScript, or with reduced motion, nothing is ever hidden.
 */
export default function MotionRoot({ still = false }: { still?: boolean }) {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("#main [data-rv]");
    const waves = document.querySelectorAll<HTMLElement>("[data-live]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => (el.dataset.s = "done"));
      return;
    }
    if (still) items.forEach((el) => (el.dataset.s = "done"));

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          const passed = e.boundingClientRect.bottom < 0;
          if (!e.isIntersecting && !passed) continue;
          el.dataset.s = passed ? "done" : "in";
          reveal.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    items.forEach((el) => {
      if (el.dataset.s === "in" || el.dataset.s === "done") return;
      el.dataset.s = "wait";
      reveal.observe(el);
    });

    // Moving water rests while it's off screen.
    const live = new IntersectionObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).dataset.live = e.isIntersecting ? "on" : "off";
    });
    waves.forEach((el) => live.observe(el));

    return () => {
      reveal.disconnect();
      live.disconnect();
    };
  }, [pathname, still]);

  return null;
}
