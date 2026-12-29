"use client";

import { useEffect, useRef } from "react";

const W = 1440;
const H = 300;
const AMP = 26;
const WL = 1080;
const CREST = 196;
const y = (x: number, phase = 0) => CREST + AMP * Math.sin((2 * Math.PI * x) / WL + phase);

function line(dy: number, phase: number, from: number, to: number) {
  const pts: string[] = [];
  for (let x = from; x <= to; x += 24) pts.push(`${x},${(y(x, phase) + dy).toFixed(1)}`);
  return pts.join(" L");
}

// White stops under the navy and navy runs past the bottom, so no hairline shows at the seam.
const WHITE = `M-24,${H - 20} L${line(0, 0, -24, W + 24)} L${W + 24},${H - 20} Z`;
const NAVY = `M-24,${H + 40} L${line(41, 1.3, -24, W + 24)} L${W + 24},${H + 40} Z`;
const TRACK = `M${line(-20, 0, -240, W + 240)}`;
const REPEAT = 6;

/**
 * The slogan surfing the High Water wave. It only moves when the page scrolls,
 * and it sits still with reduced motion. Decorative: the same words are in the hero.
 */
export default function SurfText({ words }: { words: string[] }) {
  const svg = useRef<SVGSVGElement>(null);
  const text = useRef<SVGTextElement>(null);
  const path = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let visible = false;
    let at = window.scrollY;

    const tick = () => {
      frame = 0;
      const loop = (text.current?.getComputedTextLength() ?? 0) / REPEAT;
      const gap = window.scrollY - at;
      at += Math.abs(gap) < 0.5 ? gap : gap * 0.14;
      if (loop > 0) path.current?.setAttribute("startOffset", (-((at * 0.9) % loop)).toFixed(1));
      if (visible && at !== window.scrollY) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) at = window.scrollY;
      wake();
    });
    if (svg.current) io.observe(svg.current);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className="block h-[clamp(11rem,20.8vw,22rem)] w-full bg-linear-to-b from-teal from-60% to-navy to-60%"
    >
      <path id="surf-track" d={TRACK} fill="none" />
      <text ref={text} fontSize="104" className="font-black uppercase" style={{ whiteSpace: "pre" }}>
        <textPath ref={path} href="#surf-track">
          {Array.from({ length: REPEAT }, (_, r) =>
            words.map((w, i) => (
              <tspan key={`${r}-${i}`} fill={i % 2 ? "var(--color-navy)" : "var(--color-white)"}>
                {w + "\u00a0\u00a0"}
              </tspan>
            )),
          )}
        </textPath>
      </text>
      <path d={WHITE} fill="var(--color-white)" />
      <path d={NAVY} fill="var(--color-navy)" />
    </svg>
  );
}
