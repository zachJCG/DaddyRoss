import type { CSSProperties } from "react";

/** A heading whose words rise into place one after another. Put it in a [data-rv="words"] or .enter element. */
export default function Words({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(" ").map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="word">
        <span style={{ "--i": start + i } as CSSProperties}>{w}</span>
      </span>
    </span>
  ));
}
