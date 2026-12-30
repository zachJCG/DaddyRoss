"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { importBoard, importRows } from "@/app/admin/actions";
import { FIELDS, guessFields, toRow, type ImportRow } from "@/lib/admin/import-fields";
import { readTrello, type BoardList } from "@/lib/admin/trello";
import { parseCsv } from "@/lib/csv";
import { alert, card, h2, input, primary, quiet } from "./styles";

type Kind = "contacts" | "donations" | "trello";
type Sheet = { name: string; headers: string[]; rows: string[][]; fields: string[] };
type Done = { lines: string[]; href: string; link: string };

const KINDS: Record<Kind, { label: string; how: string; accept: string }> = {
  contacts: {
    label: "Contacts",
    how: "In Google Sheets, open the tab with your contacts, then choose File, Download, Comma Separated Values (.csv).",
    accept: ".csv,.tsv,.txt,text/csv",
  },
  donations: {
    label: "Donations",
    how: "In ActBlue, open your Dashboard, then Tools, Downloads, All-Time Contributions, and export it as a CSV. Your own spreadsheet of checks works too.",
    accept: ".csv,.tsv,.txt,text/csv",
  },
  trello: {
    label: "Trello board",
    how: "In Trello, open the board’s menu, then Print, Export, and Share, Export as JSON. Save that page as a file and choose it here.",
    accept: ".json,.txt,application/json",
  },
};

const BATCH = 100;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export default function Importer({ start }: { start: Kind }) {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>(start);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [board, setBoard] = useState<BoardList[] | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  function clear() {
    setSheet(null);
    setBoard(null);
    setError("");
    setDone(null);
  }

  async function read(file: File | undefined) {
    clear();
    if (!file) return;
    if (file.size > 20_000_000) return setError("That file is over 20 MB, which is too big to import here.");
    const text = await file.text();
    if (kind === "trello") {
      const lists = readTrello(text);
      if (!lists?.length) return setError("That doesn’t look like a Trello export. Choose Export as JSON in Trello, not CSV.");
      return setBoard(lists);
    }
    if (/^PK\u0003\u0004/.test(text)) return setError("That’s an Excel file. Please download it as a CSV instead.");
    const [headers, ...rows] = parseCsv(text);
    if (!headers || !rows.length) return setError("We couldn’t find any rows in that file. The first row should be column names.");
    setSheet({ name: file.name, headers, rows, fields: guessFields(kind, headers) });
  }

  const checked = useMemo(() => {
    if (!sheet || kind === "trello") return null;
    const good: ImportRow[] = [];
    const bad: { line: number; problem: string }[] = [];
    sheet.rows.forEach((cells, i) => {
      const r = toRow(kind, sheet.fields, cells);
      if ("problem" in r) bad.push({ line: i + 2, problem: String(r.problem) });
      else good.push(r);
    });
    return { good, bad };
  }, [sheet, kind]);

  async function importSheet() {
    if (!checked || kind === "trello") return;
    const sum = { added: 0, matched: 0, skipped: 0, people: 0 };
    setError("");
    setProgress(0);
    for (let i = 0; i < checked.good.length; i += BATCH) {
      const r = await importRows(kind, checked.good.slice(i, i + BATCH)).catch(() => ({ error: "We lost the connection." }));
      if ("error" in r) {
        setProgress(null);
        return setError(`${r.error} It stopped after ${plural(i, "row")}. You can fix the file and import it again; nothing will be added twice.`);
      }
      for (const k of Object.keys(sum) as (keyof typeof sum)[]) sum[k] += r[k] ?? 0;
      setProgress(Math.min(1, (i + BATCH) / checked.good.length));
    }
    setProgress(null);
    setSheet(null);
    setDone(
      kind === "contacts"
        ? {
            lines: [
              `${plural(sum.added, "new contact")} added.`,
              sum.matched ? `${plural(sum.matched, "row")} matched someone already here. We filled in what was missing and changed nothing else.` : "",
            ],
            href: "/admin/contacts?sort=newest",
            link: "See contacts",
          }
        : {
            lines: [
              `${plural(sum.added, "donation")} added${sum.people ? `, with ${plural(sum.people, "new contact")}` : ""}.`,
              sum.skipped ? `${plural(sum.skipped, "donation")} already here, so we skipped ${sum.skipped === 1 ? "it" : "them"}.` : "",
            ],
            href: "/admin/donations",
            link: "See donations",
          },
    );
    router.refresh();
  }

  async function importTrello() {
    if (!board) return;
    setError("");
    setProgress(0);
    const r = await importBoard(board).catch(() => ({ error: "We lost the connection. It’s safe to try again." }));
    setProgress(null);
    if ("error" in r) return setError(r.error);
    setBoard(null);
    setDone({
      lines: [`${plural(r.added, "card")} added.`, r.skipped ? `${plural(r.skipped, "card")} already here, so we skipped ${r.skipped === 1 ? "it" : "them"}.` : ""],
      href: "/admin/board",
      link: "See the board",
    });
    router.refresh();
  }

  const busy = progress !== null;
  const fields = kind === "trello" ? [] : FIELDS[kind];
  const missing =
    sheet && kind === "donations" ? ["amount", "donated_on"].filter((k) => !sheet.fields.includes(k)).map((k) => fields.find((f) => f.key === k)!.label) : [];

  return (
    <div className="mt-5 max-w-4xl">
      <div role="radiogroup" aria-label="What to import" className="flex flex-wrap gap-2">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <label
            key={k}
            className="cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold leading-none ring-1 ring-inset ring-navy/25 has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-ink"
          >
            <input
              type="radio"
              name="what"
              checked={kind === k}
              disabled={busy}
              onChange={() => {
                clear();
                setKind(k);
              }}
              className="sr-only"
            />
            {KINDS[k].label}
          </label>
        ))}
      </div>

      <section className={`${card} mt-4`}>
        <p className="text-[0.9375rem] text-slate">{KINDS[kind].how}</p>
        <label className="mt-4 grid gap-1 text-sm font-semibold">
          Choose the file
          <input
            key={`${kind}${done ? "done" : ""}`}
            type="file"
            accept={KINDS[kind].accept}
            disabled={busy}
            onChange={(e) => read(e.target.files?.[0])}
            className="text-[0.9375rem] font-normal file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-navy file:px-4 file:text-sm file:font-bold file:text-white"
          />
        </label>
        <p role="alert" className={`mt-3 text-[0.9375rem] font-semibold empty:hidden ${alert}`}>
          {error}
        </p>
        <div role="status" className="empty:hidden">
          {done && (
            <div className="mt-4 rounded-xl bg-teal/10 p-4 text-[0.9375rem]">
              {done.lines.filter(Boolean).map((l) => (
                <p key={l}>{l}</p>
              ))}
              <Link href={done.href} className={`${quiet} mt-2 inline-block`}>
                {done.link}
              </Link>
            </div>
          )}
        </div>
      </section>

      {sheet && checked && (
        <section className={`${card} mt-4`} aria-labelledby="match">
          <h2 id="match" className={h2}>
            Check the columns
          </h2>
          <p className="mt-1 text-[0.9375rem] text-slate">We matched what we recognized. Change any that are wrong; the rest are skipped.</p>
          <ul className="mt-4 divide-y divide-navy/10">
            {sheet.headers.map((h, i) => {
              const sample = sheet.rows.map((r) => r[i]).filter(Boolean).slice(0, 3).join(" · ");
              return (
                <li key={i} className="grid items-center gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[minmax(0,1fr)_14rem]">
                  <span className="min-w-0 text-[0.9375rem]">
                    <span className="block truncate font-semibold">{h || `Column ${i + 1}`}</span>
                    <span className="block truncate text-sm text-slate">{sample || "Empty"}</span>
                  </span>
                  <select
                    aria-label={`What ${h || `column ${i + 1}`} holds`}
                    value={sheet.fields[i]}
                    disabled={busy}
                    onChange={(e) => {
                      const v = e.target.value;
                      // Each field comes from one column, so picking it here takes it from the other.
                      setSheet({ ...sheet, fields: sheet.fields.map((f, n) => (n === i ? v : f === v ? "" : f)) });
                    }}
                    className={input}
                  >
                    <option value="">Skip this column</option>
                    {fields.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </li>
              );
            })}
          </ul>

          {missing.length > 0 && <p className={`mt-4 text-[0.9375rem] font-semibold ${alert}`}>Please choose a column for: {missing.join(", ")}.</p>}
          {checked.bad.length > 0 && missing.length === 0 && (
            <details className="mt-4 text-[0.9375rem]">
              <summary className={quiet}>{plural(checked.bad.length, "row")} will be skipped</summary>
              <ul className="mt-2 text-slate">
                {checked.bad.slice(0, 20).map((b) => (
                  <li key={b.line}>
                    Row {b.line}: {b.problem}
                  </li>
                ))}
                {checked.bad.length > 20 && <li>And {checked.bad.length - 20} more.</li>}
              </ul>
            </details>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" className={primary} disabled={busy || checked.good.length === 0 || missing.length > 0} onClick={importSheet}>
              {busy ? `Importing… ${Math.round((progress ?? 0) * 100)}%` : `Import ${plural(checked.good.length, "row")}`}
            </button>
            <button type="button" className={quiet} disabled={busy} onClick={clear}>
              Start over
            </button>
          </div>
        </section>
      )}

      {board && (
        <section className={`${card} mt-4`} aria-labelledby="lists">
          <h2 id="lists" className={h2}>
            What’s on this board
          </h2>
          <ul className="mt-3 divide-y divide-navy/10 text-[0.9375rem]">
            {board.map((l, i) => (
              <li key={i} className="flex justify-between gap-4 py-2">
                <span className="font-semibold">{l.name}</span>
                <span className="text-slate">{plural(l.cards.length, "card")}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate">
            Each list becomes a column. Descriptions, due dates, labels and checklists come along. Comments, attachments and archived cards don’t.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button type="button" className={primary} disabled={busy} onClick={importTrello}>
              {busy ? "Importing…" : `Import ${plural(board.reduce((n, l) => n + l.cards.length, 0), "card")}`}
            </button>
            <button type="button" className={quiet} disabled={busy} onClick={clear}>
              Start over
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
