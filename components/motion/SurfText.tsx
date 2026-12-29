"use client";

import { useEffect, useRef } from "react";

type Shape = {
  w: number;
  h: number;
  /** The wave: height, length and where along it the screen starts. */
  amp: number;
  length: number;
  phase: number;
  /** Middle of the white layer, how far below it the navy sits, and how far above it the words ride. */
  y: number;
  gap: number;
  lift: number;
  /** How far the words' track runs past each edge. */
  reach: number;
};

/** From sm up: the slogan repeats along the wave and slides as the page scrolls. */
const WIDE: Shape = { w: 1440, h: 300, amp: 26, length: 1080, phase: 0, y: 196, gap: 41, lift: 20, reach: 240 };
/** Phones: drawn at phone scale, with a crest in the middle for one whole phrase to sit on. */
const PHONE: Shape = { w: 390, h: 124, amp: 10, length: 360, phase: -Math.PI / 2 - (2 * Math.PI * 195) / 360, y: 78, gap: 16, lift: 9, reach: 640 };

function wave(s: Shape, dy: number, shift: number, from: number, to: number) {
  const pts: [number, number][] = [];
  for (let x = from; x <= to; x += s.w / 60) {
    pts.push([x, s.y + dy + s.amp * Math.sin((2 * Math.PI * x) / s.length + s.phase + shift)]);
  }
  return pts;
}
const line = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");

function draw(s: Shape) {
  const l = -s.w / 60;
  const r = s.w - l;
  // White stops under the navy and navy runs past the bottom, so no hairline shows at the seam.
  const foot = s.h - s.h / 15;
  // The background turns from teal to navy where the waves always cover the line.
  const turn = `${((50 * (s.y + s.amp + foot)) / s.h).toFixed(1)}%`;
  return {
    white: `M${l},${foot} L${line(wave(s, 0, 0, l, r))} L${r},${foot} Z`,
    navy: `M${l},${s.h + 40} L${line(wave(s, s.gap, 1.3, l, r))} L${r},${s.h + 40} Z`,
    track: `M${line(wave(s, -s.lift, 0, -s.reach, s.w + s.reach))}`,
    background: `linear-gradient(var(--color-teal) ${turn}, var(--color-navy) ${turn})`,
  };
}
const wide = draw(WIDE);
const phone = draw(PHONE);

/**
 * Runs `step` every frame while the band is near the screen and `step` still has somewhere to go.
 * `start` runs each time the band comes near, early enough that the words are in place before anyone sees them.
 */
function surf(band: SVGSVGElement | null, start: () => void, step: (seconds: number) => boolean) {
  if (!band || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let frame = 0;
  let last = 0;
  let near = false;

  const tick = (now: number) => {
    const moving = step(last ? Math.min(0.05, (now - last) / 1000) : 1 / 60);
    last = moving ? now : 0;
    frame = near && moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (near && !frame) frame = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    (entries) => {
      const was = near;
      near = entries[entries.length - 1].isIntersecting;
      if (near && !was) start();
      wake();
    },
    { rootMargin: "30% 0px" },
  );
  io.observe(band);
  window.addEventListener("scroll", wake, { passive: true });
  return () => {
    io.disconnect();
    window.removeEventListener("scroll", wake);
    cancelAnimationFrame(frame);
  };
}

const REPEAT = 6;

function WideSurf({ words }: { words: [string, string] }) {
  const svg = useRef<SVGSVGElement>(null);
  const text = useRef<SVGTextElement>(null);
  const path = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    let at = 0;
    return surf(
      svg.current,
      () => (at = window.scrollY),
      (seconds) => {
        const loop = (text.current?.getComputedTextLength() ?? 0) / REPEAT;
        const left = window.scrollY - at;
        at += Math.abs(left) < 0.5 ? left : left * (1 - Math.exp(-9 * seconds));
        if (loop > 0) path.current?.setAttribute("startOffset", (-((at * 0.9) % loop)).toFixed(1));
        return at !== window.scrollY;
      },
    );
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${WIDE.w} ${WIDE.h}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className="hidden h-[clamp(11rem,20.8vw,max(22rem,16.6vw))] w-full sm:block"
      style={{ background: wide.background }}
    >
      <path id="surf-wide" d={wide.track} fill="none" />
      <text ref={text} fontSize="104" className="font-black uppercase" style={{ whiteSpace: "pre" }}>
        <textPath ref={path} href="#surf-wide">
          {Array.from({ length: REPEAT }, (_, r) =>
            words.map((w, i) => (
              <tspan key={`${r}-${i}`} fill={i % 2 ? "var(--color-navy)" : "var(--color-white)"}>
                {w + "\u00a0\u00a0"}
              </tspan>
            )),
          )}
        </textPath>
      </text>
      <path d={wide.white} fill="var(--color-white)" />
      <path d={wide.navy} fill="var(--color-navy)" />
    </svg>
  );
}

/** How far apart the phrases ride: when one is centered, the other is off the screen. */
const APART = 420;
/** The middle of the screen, measured along the track. */
const CENTER = (() => {
  const pts = wave(PHONE, -PHONE.lift, 0, -PHONE.reach, PHONE.w / 2 + 0.01);
  return pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0) + PHONE.w / 2 - pts[pts.length - 1][0];
})();

/**
 * Phones only have room for one phrase, so it rests centered on the crest. As the band
 * passes the middle of the screen, a swell carries it off and brings in the next one.
 */
function PhoneSurf({ words }: { words: [string, string] }) {
  const svg = useRef<SVGSVGElement>(null);
  const paths = useRef<(SVGTextPathElement | null)[]>([]);

  useEffect(() => {
    let at = 0;
    let speed = 0;
    let second = false;
    /** Where the words belong: on one phrase or the other, leaning a little with the scroll. */
    const goal = () => {
      const { top, height } = svg.current!.getBoundingClientRect();
      const up = 1 - (top + height / 2) / window.innerHeight; // 0 at the bottom of the screen, 1 at the top
      if (up > 0.5) second = true;
      else if (up < 0.42) second = false;
      const lean = Math.max(-0.4, Math.min(0.4, up - (second ? 0.72 : 0.25)));
      return (second ? APART : 0) + lean * 60;
    };
    const place = () => paths.current.forEach((p, i) => p?.setAttribute("startOffset", (CENTER + i * APART - at).toFixed(1)));
    return surf(
      svg.current,
      () => {
        at = goal();
        speed = 0;
        place();
      },
      (seconds) => {
        // A soft spring: it swells, runs a hair long and settles.
        const to = goal();
        speed += (70 * (to - at) - 12.5 * speed) * seconds;
        at += speed * seconds;
        const moving = Math.abs(to - at) > 0.2 || Math.abs(speed) > 2;
        if (!moving) at = to;
        place();
        return moving;
      },
    );
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${PHONE.w} ${PHONE.h}`}
      aria-hidden="true"
      focusable="false"
      className="block h-auto w-full sm:hidden"
      style={{ background: phone.background }}
    >
      <path id="surf-phone" d={phone.track} fill="none" />
      {words.map((w, i) => (
        <text key={w} fontSize="46" textAnchor="middle" className="font-black uppercase" fill={i % 2 ? "var(--color-navy)" : "var(--color-white)"}>
          <textPath ref={(el) => { paths.current[i] = el; }} href="#surf-phone" startOffset={(CENTER + i * APART).toFixed(1)}>
            {w}
          </textPath>
        </text>
      ))}
      <path d={phone.white} fill="var(--color-white)" />
      <path d={phone.navy} fill="var(--color-navy)" />
    </svg>
  );
}

/**
 * The slogan surfing the High Water wave. It only moves when the page scrolls,
 * and it sits still with reduced motion. Decorative: the same words are in the hero.
 */
export default function SurfText({ words }: { words: [string, string] }) {
  return (
    <>
      <PhoneSurf words={words} />
      <WideSurf words={words} />
    </>
  );
}
