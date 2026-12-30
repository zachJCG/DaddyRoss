import { currentAdmin } from "@/lib/admin/auth";
import { contactFilters, findContacts } from "@/lib/admin/contacts";
import { dayOf, fullName, SUPPORT, today } from "@/lib/admin/format";
import { toCsv } from "@/lib/csv";
import { SIGNUP_TYPES, type SignupType } from "@/lib/signup-types";

/** The database answers at most 1,000 rows at a time, so ask until it runs out. */
async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code: string } | null }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error && error.code !== "PGRST103") throw new Error(`export failed: ${error.code}`);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

/** contacts, donations, signups, yard-signs and tasks, each as a .csv. These double as the campaign's backup. */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const admin = await currentAdmin();
  if (!admin) return new Response("Please sign in first.", { status: 401 });
  const { db } = admin;
  const { file } = await params;

  let csv: string;
  if (file === "contacts.csv") {
    const f = contactFilters(Object.fromEntries(new URL(req.url).searchParams));
    const rows = await all((a, b) => findContacts(db, f).range(a, b));
    const notes = new Map<string, string[]>();
    for (const n of await all((a, b) => db.from("contact_notes").select("*").order("created_at").order("id").range(a, b))) {
      notes.set(n.contact_id, [...(notes.get(n.contact_id) ?? []), `${dayOf(n.created_at)}: ${n.body}`]);
    }
    csv = toCsv([
      ["First Name", "Last Name", "Email", "Phone", "Address", "City", "State", "ZIP", "Occupation", "Employer", "Support Level", "Tags", "Do Not Contact", "Total Given", "Gifts", "Last Gift", "Source", "Added", "Note History"],
      ...rows.map((c) => [
        c.first_name, c.last_name, c.email, c.phone, c.address, c.city, c.state, c.zip, c.occupation, c.employer,
        c.support && SUPPORT[c.support as keyof typeof SUPPORT], c.tags?.join(", "), c.do_not_contact,
        ((c.total_cents ?? 0) / 100).toFixed(2), c.gifts, c.last_gift_on, c.source, c.created_at && dayOf(c.created_at),
        notes.get(c.id!)?.join("\n"),
      ]),
    ]);
  } else if (file === "donations.csv") {
    const rows = await all((a, b) =>
      db.from("donations").select("*, contacts(*)").order("donated_on", { ascending: false }).order("id").range(a, b),
    );
    csv = toCsv([
      ["Date", "Amount", "Method", "Refunded", "Thanked", "Note", "First Name", "Last Name", "Email", "Phone", "Address", "City", "State", "ZIP", "Occupation", "Employer"],
      ...rows.map((g) => [
        g.donated_on, (g.amount_cents / 100).toFixed(2), g.method, g.refunded, g.thanked_at && dayOf(g.thanked_at), g.note,
        g.contacts.first_name, g.contacts.last_name, g.contacts.email, g.contacts.phone, g.contacts.address, g.contacts.city,
        g.contacts.state, g.contacts.zip, g.contacts.occupation, g.contacts.employer,
      ]),
    ]);
  } else if (file === "signups.csv") {
    const rows = await all((a, b) =>
      db.from("signups").select("*").neq("type", "yard-sign").order("created_at", { ascending: false }).order("id").range(a, b),
    );
    csv = toCsv([
      ["Signed Up", "For", "First Name", "Last Name", "Email", "Phone", "Address", "ZIP", "Message", "Handled"],
      ...rows.map((s) => [
        dayOf(s.created_at), SIGNUP_TYPES[s.type as SignupType], s.first_name, s.last_name, s.email, s.phone, s.address, s.zip,
        s.message, s.handled_at && dayOf(s.handled_at),
      ]),
    ]);
  } else if (file === "yard-signs.csv") {
    const rows = await all((a, b) => db.from("signups").select("*").eq("type", "yard-sign").order("created_at").order("id").range(a, b));
    csv = toCsv([
      ["Status", "Signs", "First Name", "Last Name", "Address", "ZIP", "Phone", "Email", "Note", "Requested", "Delivered", "Picked Up"],
      ...rows.map((s) => [
        s.picked_up_at ? "Picked Up" : s.handled_at ? "In Yard" : "To Deliver", s.signs, s.first_name, s.last_name, s.address, s.zip,
        s.phone, s.email, s.message, dayOf(s.created_at), s.handled_at && dayOf(s.handled_at), s.picked_up_at && dayOf(s.picked_up_at),
      ]),
    ]);
  } else if (file === "tasks.csv") {
    const rows = await all((a, b) =>
      db
        .from("tasks")
        .select("*, board_columns(name), contacts(first_name, last_name, email, phone)")
        .order("column_id")
        .order("position")
        .order("id")
        .range(a, b),
    );
    csv = toCsv([
      ["Column", "Task", "Details", "Due", "Assigned To", "Contact", "Added"],
      ...rows.map((t) => [
        t.board_columns.name, t.title, t.details, t.due_on, admin.team.find((a) => a.email === t.assignee)?.name ?? t.assignee,
        t.contacts && fullName(t.contacts), dayOf(t.created_at),
      ]),
    ]);
  } else {
    return new Response("Not found.", { status: 404 });
  }

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="ross-${file.replace(".csv", "")}-${today()}.csv"`,
    },
  });
}
