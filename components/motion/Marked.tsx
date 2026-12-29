/** Copy with one phrase swiped by a highlighter as it scrolls into view. */
export default function Marked({ text, phrase }: { text: string; phrase?: string }) {
  const at = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark data-rv="mark">{phrase}</mark>
      {text.slice(at + phrase.length)}
    </>
  );
}
