import type { CSSProperties, ReactNode } from "react";

/** Copy with a phrase swiped by a highlighter as it scrolls into view. Several phrases, in the order they appear, are swiped one after another. */
export default function Marked({ text, phrase = [] }: { text: string; phrase?: string | string[] }) {
  const parts: ReactNode[] = [];
  let rest = text;
  for (const p of [phrase].flat()) {
    const at = p ? rest.indexOf(p) : -1;
    if (at < 0) continue;
    parts.push(
      rest.slice(0, at),
      <mark key={p} data-rv="mark" style={{ "--i": parts.length / 2 } as CSSProperties}>
        {p}
      </mark>,
    );
    rest = rest.slice(at + p.length);
  }
  return (
    <>
      {parts}
      {rest}
    </>
  );
}
