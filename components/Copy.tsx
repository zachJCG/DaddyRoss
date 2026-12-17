import { isTodo } from "@/content/site";

/** Renders copy; unwritten copy (TODO(ross):) shows as a clearly marked placeholder. */
export default function Copy({ text, className = "" }: { text: string; className?: string }) {
  if (isTodo(text)) {
    return (
      <p className={`todo ${className}`}>
        <strong className="font-bold">Copy needed — </strong>
        {text.replace("TODO(ross):", "").trim()}
      </p>
    );
  }
  return <p className={className}>{text}</p>;
}
