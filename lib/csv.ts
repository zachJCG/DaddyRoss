/** Reads a CSV file: quoted cells, commas and line breaks inside quotes, tabs or semicolons as separators. */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^\uFEFF/, "");
  const firstLine = s.slice(0, (s.search(/[\r\n]/) + 1 || s.length + 1) - 1);
  const sep = [",", "\t", ";"].reduce((a, b) => (firstLine.split(b).length > firstLine.split(a).length ? b : a));
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some((c) => c !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') (cell += '"'), i++;
      else quoted = false;
    } else if (c === '"' && cell.trim() === "") {
      cell = "";
      quoted = true;
    } else if (c === sep) endCell();
    else if (c === "\n") endRow();
    else if (c !== "\r") cell += c;
    else if (s[i + 1] !== "\n") endRow();
  }
  if (cell || row.length) endRow();
  return rows;
}

/**
 * A cell that starts like a formula would run when the file is opened in Sheets or
 * Excel, and strangers can type into our forms. A leading ' makes it plain text.
 */
const guard = (v: string) => (/^[=@\t\r]/.test(v) || (/^[+-]/.test(v) && !/^[+-]?[\d\s().-]+$/.test(v)) ? `'${v}` : v);
/** Undoes guard() when one of our own files is imported again. */
export const unguard = (v: string) => (/^'[=@+-]/.test(v) ? v.slice(1) : v);

export function toCsv(rows: (string | number | boolean | null | undefined)[][]): string {
  const cell = (v: (typeof rows)[number][number]) => {
    const t = typeof v === "string" ? guard(v) : v === true ? "Yes" : v === false ? "No" : String(v ?? "");
    return /[",\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
  };
  // The BOM makes Excel read accents correctly.
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
