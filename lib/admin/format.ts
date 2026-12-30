import type { Tables } from "@/lib/database.types";
import { MUNROE_FALLS_ZIP } from "@/lib/signup-types";

export type Contact = Tables<"contacts">;
export type Donation = Tables<"donations">;
export type Task = Tables<"tasks">;
export type BoardColumn = Tables<"board_columns">;
export type Note = Tables<"contact_notes">;
export type Signup = Tables<"signups">;

export const SUPPORT = { strong: "Strong", leaning: "Leaning", undecided: "Undecided", opposed: "Opposed" } as const;
export const NOTE_KINDS = { note: "Note", call: "Call", text: "Text", email: "Email", door: "Door Knock", meeting: "Meeting" } as const;
export const METHODS = ["ActBlue", "Check", "Cash", "In-kind", "Other"] as const;
/** Offered on every contact, on top of any tags already in use. */
export const STARTER_TAGS = ["Volunteer", "Yard Sign", "Host", "Updates"];

/** The campaign's own clock, wherever the server is. */
const ZONE = "America/New_York";

export function money(cents: number) {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

/** "$25", "1,250.50" -> cents. Undefined if it isn't an amount above zero. */
export function parseMoney(s: string): number | undefined {
  const t = s.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return undefined;
  const cents = Math.round(Number(t) * 100);
  return cents > 0 && cents <= 2_000_000_000 ? cents : undefined;
}

/** The day a moment fell on in Munroe Falls, as YYYY-MM-DD. */
export const dayOf = (t: string | Date) => new Date(t).toLocaleDateString("en-CA", { timeZone: ZONE });
export const today = () => dayOf(new Date());

export function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** For dates without a time, like a gift or a due date. */
export function day(d: string) {
  const sameYear = d.slice(0, 4) === today().slice(0, 4);
  return new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  });
}

export const dateTime = (t: string) =>
  new Date(t).toLocaleString("en-US", { timeZone: ZONE, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

type Named = { first_name: string | null; last_name: string | null; email?: string | null; phone?: string | null };
export const fullName = (c: Named) =>
  [c.first_name, c.last_name].filter(Boolean).join(" ") || c.email || c.phone || "No name";

export function phone(p: string) {
  const d = p.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
}

export const mapUrl = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
/** Where a yard sign goes. People type only their street, because signs stay in town. */
export const signPlace = (s: Pick<Signup, "address" | "zip">) =>
  [s.address, (!s.zip || s.zip.startsWith(MUNROE_FALLS_ZIP)) && "Munroe Falls, OH", s.zip].filter(Boolean).join(", ");
export const signCount = (n: number) => `${n} ${n === 1 ? "sign" : "signs"}`;

/** "Volunteer, yard sign ,": the tags in a comma-separated list. */
export const splitTags = (s: string) => [...new Set(s.split(/[,;|]/).map((t) => t.trim().slice(0, 40)).filter(Boolean))];
