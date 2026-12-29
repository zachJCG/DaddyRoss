import type { CSSProperties } from "react";

/**
 * One word split into letters so each can move. Screen readers get the whole
 * word unless the parent already supplies it (`silent`).
 */
export default function Letters({ text, start = 0, silent = false }: { text: string; start?: number; silent?: boolean }) {
  return (
    <>
      {!silent && <span className="sr-only">{text}</span>}
      <span aria-hidden="true" className="ltrs">
        {Array.from(text).map((c, i) => (
          <span key={i} className="ltr" style={{ "--i": start + i } as CSSProperties}>
            <span>{c === " " ? "\u00a0" : c}</span>
          </span>
        ))}
      </span>
    </>
  );
}
