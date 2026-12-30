"use client";

import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import MotionRoot from "@/components/motion/MotionRoot";

// False until the first page has hydrated.
let hydrated = false;
// True from Back or Forward (or an iPhone edge swipe) until the next tap or click.
let returning = false;

/**
 * How this page arrives:
 * - first: opened directly, so its openers play right away
 * - tide: from a link, so its openers wait for the wave to come in (see app/motion.css)
 * - still: Back or Forward. The visitor has seen it, so it's simply there, like the browser's own swipe expects
 */
function arrival(): "first" | "tide" | "still" {
  if (!hydrated) return "first";
  if (returning) return "still";
  return "startViewTransition" in document ? "tide" : "first";
}
// A negative delay starts every opener at its end.
const delay = { first: undefined, tide: "0.35s", still: "-20s" };

export default function Template({ children }: { children: React.ReactNode }) {
  const [how] = useState(arrival);
  useEffect(() => {
    if (hydrated) return;
    hydrated = true;
    window.addEventListener("popstate", () => (returning = true));
    window.addEventListener("click", () => (returning = false), true);
  }, []);
  const page = useRef<HTMLDivElement>(null);
  return (
    <>
      <ViewTransition
        enter="tide-in"
        exit="tide-out"
        default="none"
        onEnter={() => {
          // Links like /values#equality land partway down: start the tide from there.
          const top = page.current?.getBoundingClientRect().top ?? 0;
          document.documentElement.style.setProperty("--tide-y", `${Math.max(0, -top)}px`);
        }}
      >
        <div ref={page} className="bg-paper" style={delay[how] ? ({ "--rv-delay": delay[how] } as CSSProperties) : undefined}>
          {children}
        </div>
      </ViewTransition>
      <MotionRoot still={how === "still"} />
    </>
  );
}
