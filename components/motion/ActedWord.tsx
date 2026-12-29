import Letters from "./Letters";

/**
 * Each value acts out what it means:
 * - Equality: letters of different heights level out
 * - Transparency: see-through letters come into focus
 * - Sustainability: a wave that keeps going through the word
 */
export default function ActedWord({ value, suffix = "" }: { value: string; suffix?: string }) {
  return (
    <span className={`act act-${value.toLowerCase()}`}>
      <Letters text={value + suffix} />
    </span>
  );
}
