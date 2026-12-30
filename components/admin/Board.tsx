"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { deleteColumn, deleteTask, moveColumn, moveTask, saveColumn, saveTask, type Result } from "@/app/admin/actions";
import type { Admin } from "@/lib/admin/auth";
import { day, type BoardColumn, type Task } from "@/lib/admin/format";
import { Icon } from "./icons";
import { alert, h1, h2, input, primary, quiet, secondary } from "./styles";
import { ActionForm, DeleteButton, Field, Message, offline } from "./ui";

type Card = Task & { person: string | null };
type Open = { kind: "task"; task?: Card; column: string } | { kind: "column"; column?: BoardColumn } | null;

/**
 * The task board. Cards drag between columns with a mouse; opening a card and
 * changing its column does the same on a phone or a keyboard.
 */
export default function Board({
  columns,
  tasks: saved,
  team,
  today,
  openTask,
}: {
  columns: BoardColumn[];
  tasks: Card[];
  team: Admin[];
  today: string;
  openTask?: string;
}) {
  const [tasks, setTasks] = useState(saved);
  const [open, setOpen] = useState<Open>(() => {
    const t = saved.find((t) => t.id === openTask);
    return t ? { kind: "task", task: t, column: t.column_id } : null;
  });
  const [dragging, setDragging] = useState<string | null>(null);
  /** Where the dragged card would land: before a card, or at the end of a column. */
  const [target, setTarget] = useState<{ column: string; before: string | null } | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [, start] = useTransition();

  // The server's answer wins once it arrives.
  useEffect(() => setTasks(saved), [saved]);

  const byColumn = useMemo(() => {
    const map = new Map<string, Card[]>(columns.map((c) => [c.id, []]));
    for (const t of [...tasks].sort((a, b) => a.position - b.position)) map.get(t.column_id)?.push(t);
    return map;
  }, [columns, tasks]);

  function drop() {
    const moved = tasks.find((t) => t.id === dragging);
    const to = target;
    setDragging(null);
    setTarget(null);
    if (!moved || !to || to.before === moved.id) return;
    const others = (byColumn.get(to.column) ?? []).filter((t) => t.id !== moved.id);
    const at = to.before ? others.findIndex((t) => t.id === to.before) : others.length;
    const above = others[at - 1]?.position;
    const below = others[at]?.position;
    const position = above === undefined ? (below ?? 2) - 1 : below === undefined ? above + 1 : (above + below) / 2;
    setTasks((all) => all.map((t) => (t.id === moved.id ? { ...t, column_id: to.column, position } : t)));
    start(async () => {
      const r = await moveTask(moved.id, to.column, position).catch(offline);
      setResult(r?.ok ? null : r);
      if (!r?.ok) setTasks(saved);
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Board</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} onClick={() => setOpen({ kind: "column" })}>
            Add column
          </button>
          {columns[0] && (
            <button type="button" className={primary} onClick={() => setOpen({ kind: "task", column: columns[0].id })}>
              <Icon name="plus" /> Add task
            </button>
          )}
        </div>
      </div>
      <div className="mt-2 min-h-5">
        <Message result={result} />
      </div>

      <div className="-mx-4 mt-2 flex snap-x snap-mandatory scroll-px-4 items-start gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:snap-none lg:px-0">
        {columns.map((c, i) => {
          const cards = byColumn.get(c.id) ?? [];
          const over = target?.column === c.id;
          return (
            <section
              key={c.id}
              aria-label={c.name}
              className={`w-[82vw] max-w-[19rem] shrink-0 snap-start rounded-2xl bg-navy/[0.06] p-2.5 ring-2 ring-inset lg:w-64 lg:max-w-none lg:flex-1 ${over ? "ring-teal" : "ring-transparent"}`}
              onDragOver={(e) => {
                if (!dragging) return;
                e.preventDefault();
                const el = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
                let before: string | null = null;
                if (el) {
                  const box = el.getBoundingClientRect();
                  const n = cards.findIndex((t) => t.id === el.dataset.card);
                  before = e.clientY < box.top + box.height / 2 ? cards[n].id : (cards[n + 1]?.id ?? null);
                }
                if (target?.column !== c.id || target.before !== before) setTarget({ column: c.id, before });
              }}
              onDrop={(e) => {
                e.preventDefault();
                drop();
              }}
            >
              <div className="flex items-center justify-between gap-2 px-1.5 pb-2">
                <h2 className={`${h2} min-w-0 truncate`}>
                  {c.name} <span className="font-normal text-slate">{cards.length}</span>
                </h2>
                <button type="button" className={quiet} onClick={() => setOpen({ kind: "column", column: c })} aria-label={`Edit column ${c.name}`}>
                  Edit
                </button>
              </div>
              <ul className="grid gap-2">
                {cards.map((t) => (
                  <li key={t.id} data-card={t.id} className={over && target.before === t.id && dragging !== t.id ? "border-t-2 border-teal pt-1" : ""}>
                    <button
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", t.title);
                        setDragging(t.id);
                      }}
                      onDragEnd={() => (setDragging(null), setTarget(null))}
                      onClick={() => setOpen({ kind: "task", task: t, column: t.column_id })}
                      className={`w-full cursor-pointer rounded-xl bg-white p-3 text-left text-[0.9375rem] leading-snug shadow-[0_1px_2px_rgb(0_24_66/0.12)] hover:ring-1 hover:ring-navy/25 ${dragging === t.id ? "opacity-40" : ""}`}
                    >
                      <span className={`block font-semibold [overflow-wrap:anywhere] ${c.is_done ? "text-slate" : ""}`}>{t.title}</span>
                      <span className="mt-1 flex flex-wrap gap-x-3 text-[0.8125rem] text-slate empty:hidden">
                        {t.due_on && (
                          <span className={t.due_on < today && !c.is_done ? `font-bold ${alert}` : ""}>
                            {t.due_on < today && !c.is_done ? "Overdue" : "Due"} {day(t.due_on)}
                          </span>
                        )}
                        {t.assignee && <span>{team.find((a) => a.email === t.assignee)?.name ?? t.assignee}</span>}
                        {t.person && <span>{t.person}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {over && target.before === null && cards.length > 0 && <div className="mt-2 border-t-2 border-teal" />}
              <button
                type="button"
                className="mt-2 flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 text-sm font-semibold text-slate hover:bg-navy/5"
                onClick={() => setOpen({ kind: "task", column: c.id })}
              >
                <Icon name="plus" /> Add a task<span className="sr-only"> to {c.name}</span>
              </button>
              <span className="sr-only">
                Column {i + 1} of {columns.length}
              </span>
            </section>
          );
        })}
      </div>
      {columns.length === 0 && <p className="mt-2 text-slate">Add a column to get started, or import your Trello board.</p>}
      <p className="mt-2 text-sm text-slate">
        <Link href="/admin/import?what=trello" className={quiet}>
          Import from Trello
        </Link>{" "}
        or{" "}
        <a href="/admin/export/tasks.csv" className={quiet} download>
          export these tasks
        </a>
        .
      </p>

      <Dialog open={open !== null} onClose={() => setOpen(null)}>
        {open?.kind === "task" && (
          <TaskForm key={open.task?.id ?? "new"} open={open} columns={columns} team={team} onDone={() => setOpen(null)} />
        )}
        {open?.kind === "column" && (
          <ColumnForm key={open.column?.id ?? "new"} column={open.column} columns={columns} onDone={() => setOpen(null)} />
        )}
      </Dialog>
    </>
  );
}

function Dialog({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open) ref.current?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Clicking the dark area outside closes it, unless the press started inside (selecting text).
      onMouseDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto w-[min(34rem,calc(100vw-1.5rem))] rounded-2xl bg-paper p-0 text-navy backdrop:bg-navy/50"
    >
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}

const Close = () => (
  <button type="button" className={quiet} onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
    Close
  </button>
);

function TaskForm({
  open,
  columns,
  team,
  onDone,
}: {
  open: { task?: Card; column: string };
  columns: BoardColumn[];
  team: Admin[];
  onDone: () => void;
}) {
  const t = open.task;
  return (
    <>
      <h2 className="mb-4 text-xl font-bold">{t ? "Edit task" : "Add task"}</h2>
      <ActionForm action={saveTask.bind(null, t?.id ?? null)} submit={t ? "Save" : "Add task"} onDone={onDone} extra={<Close />}>
        <input type="hidden" name="contact_id" value={t?.contact_id ?? ""} />
        <Field label="Task">
          <input name="title" required maxLength={300} defaultValue={t?.title} autoFocus={!t} autoComplete="off" className={input} />
        </Field>
        <Field label="Details" hint="(optional)">
          <textarea name="details" rows={5} maxLength={20000} defaultValue={t?.details ?? ""} className={`${input} resize-y`} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Column">
            <select name="column_id" defaultValue={open.column} className={input}>
              {columns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Due">
            <input name="due_on" type="date" defaultValue={t?.due_on ?? ""} className={input} />
          </Field>
          <Field label="Who">
            <select name="assignee" defaultValue={t?.assignee ?? ""} className={input}>
              <option value="">No one yet</option>
              {team.map((a) => (
                <option key={a.email} value={a.email}>
                  {a.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {t?.contact_id && t.person && (
          <p className="text-sm">
            About{" "}
            <Link href={`/admin/contacts/${t.contact_id}`} className={quiet}>
              {t.person}
            </Link>
          </p>
        )}
      </ActionForm>
      {t && (
        <div className="mt-5 border-t border-navy/10 pt-4">
          <DeleteButton action={deleteTask.bind(null, t.id)} label="Delete task" confirm="Delete this task?" onDone={onDone} />
        </div>
      )}
    </>
  );
}

function ColumnForm({ column: c, columns, onDone }: { column?: BoardColumn; columns: BoardColumn[]; onDone: () => void }) {
  const [result, setResult] = useState<Result>(null);
  const [pending, start] = useTransition();
  const at = columns.findIndex((x) => x.id === c?.id);
  const move = (by: -1 | 1) => start(async () => setResult(await moveColumn(c!.id, by).catch(offline)));
  return (
    <>
      <h2 className="mb-4 text-xl font-bold">{c ? "Edit column" : "Add column"}</h2>
      <ActionForm action={saveColumn.bind(null, c?.id ?? null)} submit={c ? "Save" : "Add column"} onDone={onDone} extra={<Close />}>
        <Field label="Name">
          <input name="name" required maxLength={60} defaultValue={c?.name} autoFocus={!c} autoComplete="off" className={input} />
        </Field>
        <label className="flex items-center gap-3 text-[0.9375rem]">
          <input type="checkbox" name="is_done" defaultChecked={c?.is_done} className="size-5 accent-[var(--color-teal-ink)]" />
          Tasks here are finished
        </label>
      </ActionForm>
      {c && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-navy/10 pt-4">
          <button type="button" className={quiet} disabled={pending || at <= 0} onClick={() => move(-1)}>
            Move left
          </button>
          <button type="button" className={quiet} disabled={pending || at === columns.length - 1} onClick={() => move(1)}>
            Move right
          </button>
          <DeleteButton action={deleteColumn.bind(null, c.id)} label="Delete column" confirm="Delete this column?" onDone={onDone} />
          <Message result={result?.ok ? null : result} />
        </div>
      )}
    </>
  );
}
