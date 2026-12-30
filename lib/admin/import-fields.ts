import { parseMoney, splitTags } from "./format";
import { unguard } from "@/lib/csv";

/** Columns the importer understands. `names` are headers to recognize, lowercase, letters and digits only. */
type Field = { key: string; label: string; names: string[] };

const person: Field[] = [
  { key: "first_name", label: "First name", names: ["firstname", "first", "donorfirstname", "givenname", "fname"] },
  { key: "last_name", label: "Last name", names: ["lastname", "last", "donorlastname", "surname", "familyname", "lname"] },
  { key: "full_name", label: "Full name", names: ["name", "fullname", "contact", "contactname", "donor", "donorname", "person"] },
  { key: "email", label: "Email", names: ["email", "emailaddress", "donoremail", "mail"] },
  { key: "phone", label: "Phone", names: ["phone", "phonenumber", "donorphone", "cell", "mobile", "cellphone", "mobilephone", "telephone"] },
  { key: "address", label: "Street address", names: ["address", "streetaddress", "street", "address1", "donoraddr1", "addr1", "mailingaddress"] },
  { key: "city", label: "City", names: ["city", "donorcity", "town"] },
  { key: "state", label: "State", names: ["state", "donorstate"] },
  { key: "zip", label: "ZIP", names: ["zip", "zipcode", "postalcode", "donorzip"] },
  { key: "occupation", label: "Occupation", names: ["occupation", "donoroccupation", "job", "jobtitle"] },
  { key: "employer", label: "Employer", names: ["employer", "donoremployer", "company", "work"] },
];

export const FIELDS: Record<"contacts" | "donations", Field[]> = {
  contacts: [
    ...person,
    { key: "support", label: "Support level", names: ["support", "supportlevel", "supporter"] },
    { key: "do_not_contact", label: "Do not contact", names: ["donotcontact", "dnc", "donotcall", "donotemail", "optout", "optedout", "unsubscribed"] },
    { key: "tags", label: "Tags", names: ["tags", "tag", "labels", "groups", "category", "type", "interests"] },
    { key: "note", label: "Notes", names: ["notes", "note", "comments", "comment", "details"] },
  ],
  donations: [
    { key: "amount", label: "Amount", names: ["amount", "donation", "donationamount", "contribution", "contributionamount", "gift", "total"] },
    { key: "donated_on", label: "Date", names: ["date", "donationdate", "contributiondate", "paymentdate", "giftdate"] },
    { key: "external_id", label: "Receipt ID", names: ["receiptid", "lineitemid", "contributionid", "ordernumber", "receipt"] },
    { key: "method", label: "Method", names: ["method", "paymentmethod", "how", "via"] },
    { key: "recurring", label: "Recurring", names: ["recurring", "recurringtotalmonths", "recurrence"] },
    { key: "refunded", label: "Refunded", names: ["refunded"] },
    { key: "thanked", label: "Thanked", names: ["thanked", "thankyou", "thankyousent"] },
    ...person,
    { key: "gift_note", label: "Donation note", names: ["note", "notes", "memo", "comments", "comment"] },
  ],
};

/** Best guess at which field each column holds. "" means skip it. No field is used twice. */
export function guessFields(kind: keyof typeof FIELDS, headers: string[]): string[] {
  const used = new Set<string>();
  const clean = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  return clean.map((h) => {
    const f = FIELDS[kind].find((f) => f.names.includes(h) && !used.has(f.key));
    if (f) used.add(f.key);
    return f?.key ?? "";
  });
}

/** Reads 2026-12-30, 12/30/2026, 12/30/26, with or without a time, and "Dec 30, 2026". */
export function parseDay(s: string): string | undefined {
  let y: number, m: number, d: number;
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/);
  const us = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/);
  if (iso) [y, m, d] = [+iso[1], +iso[2], +iso[3]];
  else if (us) [y, m, d] = [+us[3] + (us[3].length === 2 ? 2000 : 0), +us[1], +us[2]];
  else {
    const t = /[a-z]{3}/i.test(s) && /\d{4}/.test(s) ? new Date(s) : undefined;
    if (!t || isNaN(+t)) return undefined;
    [y, m, d] = [t.getFullYear(), t.getMonth() + 1, t.getDate()];
  }
  const out = new Date(Date.UTC(y, m - 1, d));
  return y >= 1990 && y <= 2100 && out.getUTCMonth() === m - 1 && out.getUTCDate() === d ? out.toISOString().slice(0, 10) : undefined;
}

const METHOD_WORDS: [RegExp, string][] = [
  [/act\s*blue|online|card|paypal|apple|web/i, "ActBlue"],
  [/che(ck|que)/i, "Check"],
  [/cash/i, "Cash"],
  [/kind/i, "In-kind"],
];

const SUPPORT_WORDS: [RegExp, string][] = [
  [/^(strong|yes|supporter|1$)/i, "strong"],
  [/^(lean|likely|2$)/i, "leaning"],
  [/^(undecided|unsure|maybe|3$)/i, "undecided"],
  [/^(oppos|no$|against|[45]$)/i, "opposed"],
];
const word = (list: [RegExp, string][], v: string) => list.find(([re]) => re.test(v))?.[1];

/** "Yes", "x", a date: anything but a clear no. */
const yes = (v: string) => !/^([$0.]+|n|no|none|n\/a|false|-+)$/i.test(v);

export type ImportRow = Record<string, string | number | boolean | string[]>;

/** Turns one spreadsheet row into what the database takes, or says why it can't. */
export function toRow(kind: keyof typeof FIELDS, fields: string[], cells: string[]): ImportRow | { problem: string } {
  const v: Record<string, string> = {};
  fields.forEach((f, i) => {
    const c = unguard((cells[i] ?? "").trim());
    if (f && c) v[f] = c;
  });

  if (v.full_name && !v.first_name && !v.last_name) {
    // "Lee, Pat" or "Pat Lee"
    const [last, first] = v.full_name.split(/,\s*/);
    if (first) [v.first_name, v.last_name] = [first, last];
    else {
      const parts = v.full_name.split(/\s+/);
      v.last_name = parts.length > 1 ? parts.pop()! : "";
      v.first_name = parts.join(" ");
    }
  }
  const limits: Record<string, number> = { first_name: 100, last_name: 100, email: 200, phone: 50, address: 300, city: 100, state: 50, zip: 20, occupation: 200, employer: 200 };
  const row: ImportRow = {};
  for (const [k, max] of Object.entries(limits)) if (v[k]) row[k] = v[k].slice(0, max);
  if (!row.first_name && !row.last_name && !row.email && !row.phone) return { problem: "no name, email or phone" };

  if (kind === "contacts") {
    if (v.tags) row.tags = splitTags(v.tags);
    if (v.note) row.note = v.note.slice(0, 5000);
    const support = v.support && word(SUPPORT_WORDS, v.support);
    if (support) row.support = support;
    if (v.do_not_contact && yes(v.do_not_contact)) row.do_not_contact = true;
    return row;
  }

  const cents = parseMoney(v.amount ?? "");
  if (!cents) return { problem: v.amount ? `"${v.amount.slice(0, 20)}" isn't an amount above zero` : "no amount" };
  const on = parseDay(v.donated_on ?? "");
  if (!on) return { problem: v.donated_on ? `"${v.donated_on.slice(0, 20)}" isn't a date we can read` : "no date" };
  row.amount_cents = cents;
  row.donated_on = on;
  if (v.external_id) row.external_id = v.external_id.slice(0, 100);
  // ActBlue's own file has receipt IDs and no method column.
  row.method = v.method ? (word(METHOD_WORDS, v.method) ?? "Other") : v.external_id ? "ActBlue" : "Other";
  // ActBlue: total months, or "unlimited". 1 or 0 is a one-time gift.
  if (v.recurring) row.recurring = !/^(0|1|no|false|n)$/i.test(v.recurring);
  if (v.refunded && yes(v.refunded)) row.refunded = true;
  // Noon, so it's the same day in Ohio.
  if (v.thanked && yes(v.thanked)) row.thanked_at = `${parseDay(v.thanked) ?? on}T12:00:00Z`;
  if (v.gift_note) row.note = v.gift_note.slice(0, 1000);
  return row;
}
