import { isTodo, showTodos } from "@/content/site";

/**
 * Renders a line of copy. Unwritten copy (TODO(ross):) shows as a marked
 * placeholder on previews and is left out of the production site.
 */
export default function Copy({ text, className = "" }: { text: string; className?: string }) {
  if (isTodo(text)) {
    if (!showTodos) return null;
    return (
      <p className={`todo ${className}`}>
        <strong className="font-bold">Copy needed — </strong>
        {text.replace("TODO(ross):", "").trim()}
      </p>
    );
  }
  return <p className={className}>{text}</p>;
}
