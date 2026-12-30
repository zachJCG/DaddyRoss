"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { userClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin/auth";
import { METHODS, NOTE_KINDS, parseMoney, splitTags, SUPPORT, today } from "@/lib/admin/format";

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
const optionalEmail = z.union([z.literal(""), z.email("That email doesn't look right.").max(200)]).optional().transform((v) => v || null);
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
    email: optionalEmail,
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

// ---------------------------------------------------------------------------
// Signups and yard signs
// ---------------------------------------------------------------------------

/** What a signup's dates become. For a yard sign, handled means it's in the yard. */
export async function setSignup(signupId: string, change: "handled" | "not-handled" | "picked-up" | "not-picked-up") {
  const { db } = await requireAdmin();
  const now = new Date().toISOString();
  const patch = {
    handled: { handled_at: now },
    "not-handled": { handled_at: null, picked_up_at: null },
    "picked-up": { picked_up_at: now },
    "not-picked-up": { picked_up_at: null },
  }[change];
  if (!patch) return;
  const { error } = await db.from("signups").update(patch).eq("id", id.parse(signupId));
  if (failed("signup update", error)) throw new Error("That didn't save.");
  refresh();
}

export async function deleteSignup(signupId: string): Promise<Result> {
  const { db } = await requireAdmin();
  const { error } = await db.from("signups").delete().eq("id", id.parse(signupId));
  if (failed("signup delete", error)) return fail("That didn't delete. Please try again.");
  refresh();
  return ok("Deleted.");
}

const signSchema = z.object({
  address: z.string().trim().min(1, "Please add the street address.").max(300),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Please enter a 5-digit ZIP code."),
  signs: z.coerce.number().int().min(1, "Please enter at least 1 sign.").max(100, "That's more than 100 signs."),
});
const newSignSchema = signSchema.extend({
  message: text(2000),
  delivered: z.literal("on").optional(),
});

async function insertSign(
  who: { first_name: string; last_name: string; email: string | null; phone: string | null; contact_id?: string },
  s: z.infer<typeof newSignSchema>,
) {
  const { db } = await requireAdmin();
  const { delivered, ...sign } = s;
  const { error } = await db
    .from("signups")
    .insert({ ...who, ...sign, type: "yard-sign", handled_at: delivered ? new Date().toISOString() : null });
  if (failed("sign add", error)) return fail();
  refresh();
  return ok(delivered ? "Added to signs in yards." : "Added to signs to deliver.");
}

/** Adds a request by typing who it's for. Finds them in contacts, or adds them. */
export async function addSign(_: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const fields = Object.fromEntries(form);
  const who = z
    .object({
      first_name: z.string().trim().min(1, "Please add their first name.").max(100),
      last_name: z.string().trim().max(100),
      email: optionalEmail,
      phone: text(50),
    })
    .safeParse(fields);
  if (!who.success) return firstIssue(who.error);
  const sign = newSignSchema.safeParse(fields);
  if (!sign.success) return firstIssue(sign.error);
  return insertSign(who.data, sign.data);
}

/** From a person's page: a sign for them. */
export async function addSignFor(contactId: string, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const sign = newSignSchema.safeParse(Object.fromEntries(form));
  if (!sign.success) return firstIssue(sign.error);
  const { data: c } = await db.from("contacts").select("first_name, last_name, email, phone").eq("id", id.parse(contactId)).single();
  if (!c) return fail("That contact was deleted.");
  return insertSign({ ...c, contact_id: contactId }, sign.data);
}

export async function updateSign(signupId: string, _: Result, form: FormData): Promise<Result> {
  const { db } = await requireAdmin();
  const parsed = signSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstIssue(parsed.error);
  const { error } = await db.from("signups").update(parsed.data).eq("id", id.parse(signupId));
  if (failed("sign update", error)) return fail();
  refresh();
  return ok();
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
      email: optionalEmail,
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstIssue(parsed.error);
  const { amount, ...rest } = parsed.data;
  const { data, error } = await db.rpc("add_donation", { gift: { ...rest, amount_cents: amount } });
  if (failed("donation add", error)) return fail();
  const r = data as { added: boolean; new_contact: boolean };
  refresh();
  if (!r.added) return fail("That gift is already here: same person, amount, date and method.");
  return ok(r.new_contact ? "Donation added, along with a new contact." : "Donation added.");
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
