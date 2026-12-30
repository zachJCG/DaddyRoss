"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { userClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin/auth";
import { METHODS, NOTE_KINDS, parseMoney, splitTags, SUPPORT, today } from "@/lib/admin/format";
import type { Json } from "@/lib/database.types";

/** What a form gets back. `at` changes every time, so the same message can show twice. */
export type Result = { ok: boolean; message: string; at: number } | null;
const ok = (message = "Saved."): Result => ({ ok: true, message, at: Date.now() });
const fail = (message = "That didn't save. Please try again."): Result => ({ ok: false, message, at: Date.now() });

type DbError = { code: string; message: string } | null;
/** Logs the reason without the row, which can hold someone's personal details. */
function failed(what: string, error: DbError) {
  if (error) console.error(`admin ${what} failed: ${error.code}`);
  return Boolean(error);
}

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max.toLocaleString("en-US")} characters.`)
    .optional()
    .transform((v) => v || null);
const id = z.uuid();
const optionalId = z.union([id, z.literal("")]).optional().transform((v) => v || null);
const date = z.iso.date("Please pick a date.");
const optionalDate = z.union([date, z.literal("")]).optional().transform((v) => v || null);
const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
const firstIssue = (e: z.ZodError) => fail(e.issues[0]?.message);

// ---------------------------------------------------------------------------
// Signing in
// ---------------------------------------------------------------------------

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "");
  if (!email || !password) return fail("Please enter your email and password.");

  const db = await userClient();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return fail("Too many tries. Please wait a few minutes.");
    if (error.code === "invalid_credentials") return fail("That email and password don't match.");
    console.error(`admin sign-in failed: ${error.code ?? error.status}`);
    return fail("We couldn't sign you in just now. Please try again.");
  }
  const { data } = await db.rpc("admins");
  if (!data?.some((a) => a.is_me)) {
    await db.auth.signOut({ scope: "local" });
    return fail("That login doesn't have access to the campaign admin.");
  }
  redirect(/^\/admin(\/[\w/-]*)?(\?[^#]*)?$/.test(next) && !next.startsWith("/admin/login") ? next : "/admin");
}

export async function signOut() {
  const db = await userClient();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const { db, me } = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const password = String(form.get("password") ?? "");
  if (password.length < 10) return fail("Please use at least 10 characters.");
  if (password !== form.get("again")) return fail("The two new passwords don't match.");
  const check = await db.auth.signInWithPassword({ email: me.email, password: current });
  if (check.error) return fail("Your current password isn't right.");
  const { error } = await db.auth.updateUser({ password });
  if (error?.code === "same_password") return fail("That's already your password.");
  if (error?.code === "weak_password") return fail("That password is too easy to guess. Please try a longer one.");
  if (error) {
    console.error(`admin password change failed: ${error.code}`);
    return fail();
  }
  await db.auth.signOut({ scope: "others" });
  return ok("Password changed. Any other devices have been signed out.");
}

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------

const contactSchema = z
  .object({
    first_name: z.string().trim().max(100).default(""),
    last_name: z.string().trim().max(100).default(""),
    email: z.union([z.literal(""), z.email("That email doesn't look right.").max(200)]).optional().transform((v) => v || null),
    phone: text(50),
    address: text(300),
    city: text(100),
    state: text(50),
    zip: text(20),
    occupation: text(200),
    employer: text(200),
    support: z.union([z.literal(""), z.enum(keys(SUPPORT))]).optional().transform((v) => v || null),
    tags: z.string().max(2000).default("").transform(splitTags),
    do_not_contact: z.literal("on").optional().transform(Boolean),
  })
  .refine((c) => c.first_name || c.last_name || c.email || c.phone, "Please add a name, email or phone number.");

export async function saveContact(contactId: string | null, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const trimmed = Object.fromEntries([...form].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v).trim()]));
  const parsed = contactSchema.safeParse(trimmed);
  if (!parsed.success) return firstIssue(parsed.error);

  if (contactId) {
    const { error } = await db.from("contacts").update(parsed.data).eq("id", id.parse(contactId));
    if (failed("contact update", error)) return fail();
    refresh();
    return ok();
  }
  const { data, error } = await db.from("contacts").insert(parsed.data).select("id").single();
  if (failed("contact add", error) || !data) return fail();
  redirect(`/admin/contacts/${data.id}`);
}

export async function deleteContact(contactId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("contacts").delete().eq("id", id.parse(contactId));
  if (error?.code === "23503") return fail("This person has donations on record, so they can't be deleted.");
  if (failed("contact delete", error)) return fail("That didn't delete. Please try again.");
  redirect("/admin/contacts");
}

export async function addNote(contactId: string, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = z
    .object({ kind: z.enum(keys(NOTE_KINDS)), body: z.string().trim().min(1, "Please write a note first.").max(5000) })
    .safeParse({ kind: form.get("kind"), body: form.get("body") });
  if (!parsed.success) return firstIssue(parsed.error);
  const { error } = await db.from("contact_notes").insert({ ...parsed.data, contact_id: id.parse(contactId) });
  if (failed("note add", error)) return fail();
  refresh();
  return ok("Note added.");
}

export async function deleteNote(noteId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("contact_notes").delete().eq("id", id.parse(noteId));
  if (failed("note delete", error)) return fail("That didn't delete. Please try again.");
  refresh();
  return ok("Note deleted.");
}

export async function setSignupHandled(signupId: string, handled: boolean) {
  const { db } = await requireAdmin();
  const { error } = await db
    .from("signups")
    .update({ handled_at: handled ? new Date().toISOString() : null })
    .eq("id", id.parse(signupId));
  if (failed("signup update", error)) throw new Error("That didn't save.");
  refresh();
}

// ---------------------------------------------------------------------------
// Donations
// ---------------------------------------------------------------------------

const giftSchema = z.object({
  amount: z.string().transform((v, ctx) => {
    const cents = parseMoney(v);
    if (!cents) ctx.addIssue({ code: "custom", message: "Please enter an amount, like 25 or 25.50." });
    return cents ?? 0;
  }),
  donated_on: date.refine((d) => d <= today(), "That date is in the future."),
  method: z.enum(METHODS),
  note: text(1000),
});

/** Adds a gift to someone already in contacts. */
export async function addDonation(contactId: string, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = giftSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstIssue(parsed.error);
  const { amount, ...gift } = parsed.data;
  const { error } = await db.from("donations").insert({ ...gift, amount_cents: amount, contact_id: id.parse(contactId) });
  if (failed("donation add", error)) return fail();
  refresh();
  return ok("Donation added.");
}

/** Adds a gift by typing who it's from. Finds them in contacts, or adds them. */
export async function addDonationFrom(_: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = giftSchema
    .extend({
      first_name: z.string().trim().min(1, "Please add their first name.").max(100),
      last_name: z.string().trim().min(1, "Please add their last name.").max(100),
      email: z.union([z.literal(""), z.email("That email doesn't look right.").max(200)]),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstIssue(parsed.error);
  const { amount, ...rest } = parsed.data;
  const { data, error } = await db.rpc("import_donations", { rows: [{ ...rest, amount_cents: amount }] });
  if (failed("donation add", error)) return fail();
  const r = data as { added: number; people: number };
  refresh();
  if (!r.added) return fail("That gift is already here: same person, amount, date and method.");
  return ok(r.people ? "Donation added, along with a new contact." : "Donation added.");
}

export async function setDonation(donationId: string, change: "thanked" | "not-thanked" | "refunded" | "not-refunded") {
  const { db } = await requireAdmin();
  const patch = {
    thanked: { thanked_at: new Date().toISOString() },
    "not-thanked": { thanked_at: null },
    refunded: { refunded: true },
    "not-refunded": { refunded: false },
  }[change];
  if (!patch) return;
  const { error } = await db.from("donations").update(patch).eq("id", id.parse(donationId));
  if (failed("donation update", error)) throw new Error("That didn't save.");
  refresh();
}

export async function deleteDonation(donationId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("donations").delete().eq("id", id.parse(donationId));
  if (failed("donation delete", error)) return fail("That didn't delete. Please try again.");
  refresh();
  return ok("Donation deleted.");
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

const taskSchema = z.object({
  title: z.string().trim().min(1, "Please give the task a name.").max(300),
  details: text(20000),
  due_on: optionalDate,
  assignee: text(200),
  contact_id: optionalId,
  column_id: id,
});

export async function saveTask(taskId: string | null, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = taskSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstIssue(parsed.error);
  const task = parsed.data;

  const existing = taskId ? (await db.from("tasks").select("column_id").eq("id", id.parse(taskId)).single()).data : null;
  if (taskId && !existing) return fail("That task was deleted.");
  // New and moved cards go to the bottom of their column.
  let position: number | undefined;
  if (existing?.column_id !== task.column_id) {
    const last = await db.from("tasks").select("position").eq("column_id", task.column_id).order("position", { ascending: false }).limit(1);
    position = (last.data?.[0]?.position ?? 0) + 1;
  }
  const { error } = taskId
    ? await db.from("tasks").update({ ...task, position }).eq("id", taskId)
    : await db.from("tasks").insert({ ...task, position });
  if (failed("task save", error)) return fail();
  refresh();
  return ok();
}

/** From a person's page: a task about them, in the first column. */
export async function addTaskFor(contactId: string, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const first = await db.from("board_columns").select("id").order("position").limit(1);
  if (!first.data?.[0]) return fail("Please add a column to the board first.");
  form.set("contact_id", contactId);
  form.set("column_id", first.data[0].id);
  const saved = await saveTask(null, null, form);
  return saved?.ok ? ok("Task added to the board.") : saved;
}

export async function moveTask(taskId: string, columnId: string, position: number): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db
    .from("tasks")
    .update({ column_id: id.parse(columnId), position: z.number().parse(position) })
    .eq("id", id.parse(taskId));
  if (failed("task move", error)) return fail("That move didn't save. Please try again.");
  refresh();
  return ok();
}

export async function deleteTask(taskId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("tasks").delete().eq("id", id.parse(taskId));
  if (failed("task delete", error)) return fail("That didn't delete. Please try again.");
  refresh();
  return ok("Task deleted.");
}

const columnName = z.string().trim().min(1, "Please name the column.").max(60);

export async function saveColumn(columnId: string | null, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const name = columnName.safeParse(form.get("name"));
  if (!name.success) return firstIssue(name.error);
  const row = { name: name.data, is_done: form.get("is_done") === "on" };
  if (columnId) {
    const { error } = await db.from("board_columns").update(row).eq("id", id.parse(columnId));
    if (failed("column save", error)) return fail();
  } else {
    const last = await db.from("board_columns").select("position").order("position", { ascending: false }).limit(1);
    const { error } = await db.from("board_columns").insert({ ...row, position: (last.data?.[0]?.position ?? 0) + 1 });
    if (failed("column add", error)) return fail();
  }
  refresh();
  return ok();
}

/** Swaps a column with the one beside it. */
export async function moveColumn(columnId: string, by: -1 | 1): Promise<Result> {
  const { db } = await requireAdmin();
  const { data } = await db.from("board_columns").select("id, position").order("position").order("created_at");
  const order = (data ?? []).map((c) => c.id);
  const from = order.indexOf(id.parse(columnId));
  const to = from + (by < 0 ? -1 : 1);
  if (from < 0 || to < 0 || to >= order.length) return ok();
  [order[from], order[to]] = [order[to], order[from]];
  const saves = await Promise.all(order.map((c, i) => db.from("board_columns").update({ position: i + 1 }).eq("id", c)));
  if (saves.some((s) => failed("column move", s.error))) return fail();
  refresh();
  return ok();
}

export async function deleteColumn(columnId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("board_columns").delete().eq("id", id.parse(columnId));
  if (error?.code === "23503") return fail("Please move or delete this column's tasks first.");
  if (failed("column delete", error)) return fail("That didn't delete. Please try again.");
  refresh();
  return ok("Column deleted.");
}

// ---------------------------------------------------------------------------
// Imports. The page reads the file and sends it here in batches.
// ---------------------------------------------------------------------------

export type ImportCounts = { added: number; matched?: number; skipped?: number; people?: number };

const cell = z.union([z.string().max(5000), z.number(), z.boolean(), z.array(z.string().max(40)).max(50)]);
const rowsSchema = z.array(z.record(z.string().max(40), cell)).min(1).max(250);

export async function importRows(kind: "contacts" | "donations", rows: unknown): Promise<ImportCounts | { error: string }> {
  const { db } = await requireAdmin();
  const parsed = rowsSchema.safeParse(rows);
  if (!parsed.success) return { error: "Some of those rows couldn't be read." };
  const { data, error } =
    kind === "donations"
      ? await db.rpc("import_donations", { rows: parsed.data as Json })
      : await db.rpc("import_contacts", { rows: parsed.data as Json, src: "Spreadsheet" });
  if (failed(`${kind} import`, error)) return { error: "The database didn't accept those rows." };
  return data as ImportCounts;
}

const boardSchema = z
  .array(
    z.object({
      name: columnName,
      cards: z
        .array(z.object({ title: z.string().trim().min(1).max(300), details: z.string().max(20000), due_on: z.union([date, z.null()]) }))
        .max(2000),
    }),
  )
  .min(1)
  .max(50);

/** Adds a Trello board's lists and cards. Importing the same board again only adds what's new. */
export async function importBoard(lists: unknown): Promise<{ added: number; skipped: number } | { error: string }> {
  const { db } = await requireAdmin();
  const parsed = boardSchema.safeParse(lists);
  if (!parsed.success) return { error: "That board couldn't be read." };
  const oops = { error: "The import stopped partway. It's safe to run it again." };

  const [columns, tasks] = await Promise.all([
    db.from("board_columns").select("id, name").order("position"),
    db.from("tasks").select("id, column_id, title").limit(1000),
  ]);
  if (failed("board read", columns.error ?? tasks.error)) return oops;
  let have = columns.data ?? [];
  const names = new Set(parsed.data.map((l) => l.name.toLowerCase()));
  if (tasks.data?.length === 0) {
    // Nothing on the board yet, so Trello's lists take the place of the starter columns.
    const spare = have.filter((c) => !names.has(c.name.toLowerCase())).map((c) => c.id);
    if (spare.length) {
      const { error } = await db.from("board_columns").delete().in("id", spare);
      if (failed("board clear", error)) return oops;
      have = have.filter((c) => !spare.includes(c.id));
    }
  }

  let added = 0;
  let skipped = 0;
  for (const [i, list] of parsed.data.entries()) {
    let column = have.find((c) => c.name.toLowerCase() === list.name.toLowerCase());
    if (!column) {
      const made = await db
        .from("board_columns")
        .insert({ name: list.name, position: i + 1, is_done: /^(done|complete|completed|finished)\b/i.test(list.name) })
        .select("id, name")
        .single();
      if (failed("column import", made.error) || !made.data) return oops;
      column = made.data;
      have.push(column);
    }
    const there = new Set(tasks.data?.filter((t) => t.column_id === column.id).map((t) => t.title));
    const fresh = list.cards.filter((c) => !there.has(c.title));
    skipped += list.cards.length - fresh.length;
    if (fresh.length) {
      const base = there.size;
      const { error } = await db
        .from("tasks")
        .insert(fresh.map((c, n) => ({ ...c, details: c.details || null, column_id: column.id, position: base + n + 1 })));
      if (failed("task import", error)) return oops;
      added += fresh.length;
    }
  }
  return { added, skipped };
}
