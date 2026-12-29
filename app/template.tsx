"use client";

import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import MotionRoot from "@/components/motion/MotionRoot";

// False until the first page has hydrated. After that, pages arrive on the tide
// (see app/motion.css), so their own animations wait for it to come in.
let hydrated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [arriving] = useState(() => hydrated);
  useEffect(() => {
    hydrated = true;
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
        <div
          ref={page}
          className="bg-paper" style={arriving ? ({ "--rv-delay": "0.35s" } as CSSProperties) : undefined}>
          {children}
        </div>
      </ViewTransition>
      <MotionRoot />
    </>
  );
}
