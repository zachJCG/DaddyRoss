import type { CSSProperties } from "react";

/** A stat whose digits roll up like an odometer. Everything else ("%", " yrs") stays put. */
export default function Odometer({ text }: { text: string }) {
  let digits = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="whitespace-pre">
        {Array.from(text).map((c, i) => {
          if (!/\d/.test(c)) return <span key={i}>{c}</span>;
          // Later digits spin further: 0 to 2, then 0 to 9 and on to 0, and so on.
          const turns = digits++ * 10 + Number(c);
          return (
            <span key={i} className="odo" style={{ "--n": turns, "--i": digits } as CSSProperties}>
              <span className="odo-size">{c}</span>
              <span className="odo-col">
                {Array.from({ length: turns + 1 }, (_, k) => (
                  <span key={k}>{k % 10}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
