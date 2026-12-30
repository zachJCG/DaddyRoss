/**
 * A cell that starts like a formula would run when the file is opened in Sheets or
 * Excel, and strangers can type into our forms. A leading ' makes it plain text.
 */
const guard = (v: string) => (/^[=@\t\r]/.test(v) || (/^[+-]/.test(v) && !/^[+-]?[\d\s().-]+$/.test(v)) ? `'${v}` : v);

export function toCsv(rows: (string | number | boolean | null | undefined)[][]): string {
  const cell = (v: (typeof rows)[number][number]) => {
    const t = typeof v === "string" ? guard(v) : v === true ? "Yes" : v === false ? "No" : String(v ?? "");
    return /[",\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
  };
  // The BOM makes Excel read accents correctly.
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
