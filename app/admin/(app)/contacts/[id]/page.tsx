import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { addDonation, addNote, addSignFor, addTaskFor, deleteContact, deleteNote, deleteSignup, setSignup } from "@/app/admin/actions";
import ContactForm from "@/components/admin/ContactForm";
import GiftActions from "@/components/admin/GiftActions";
import GiftFields from "@/components/admin/GiftFields";
import SignActions, { NewSignFields, SignFields, signStatus } from "@/components/admin/SignActions";
import { card, h1, h2, input, quiet, secondary } from "@/components/admin/styles";
import { ActionForm, DeleteButton, Field, Submit } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { dateTime, day, dayOf, fullName, mapUrl, money, NOTE_KINDS, phone, signCount, today } from "@/lib/admin/format";
import { SIGNUP_TYPES, type SignupType } from "@/lib/signup-types";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { db, team } = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [person, notes, gifts, tasks, signups, tags] = await Promise.all([
    db.from("contacts").select("*").eq("id", id).maybeSingle().throwOnError(),
    db.from("contact_notes").select("*").eq("contact_id", id).order("created_at", { ascending: false }).throwOnError(),
    db.from("donations").select("*").eq("contact_id", id).order("donated_on", { ascending: false }).throwOnError(),
    db.from("tasks").select("id, title, due_on, board_columns(name, is_done)").eq("contact_id", id).order("created_at").throwOnError(),
    db.from("signups").select("*").eq("contact_id", id).order("created_at", { ascending: false }).throwOnError(),
    db.rpc("contact_tags").throwOnError(),
  ]);
  const c = person.data;
  if (!c) notFound();

  const total = gifts.data.reduce((sum, g) => sum + (g.refunded ? 0 : g.amount_cents), 0);
  const who = (email: string) => team.find((a) => a.email === email)?.name ?? email;
  const digits = c.phone?.replace(/[^\d+]/g, "");
  const place = [c.address, c.city, [c.state, c.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  return (
    <>
      <Link href="/admin/contacts" className={quiet}>
        All contacts
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className={`${h1} [overflow-wrap:anywhere]`}>{fullName(c)}</h1>
          <p className="mt-1 text-sm text-slate">
            {c.do_not_contact && <strong className="text-navy">Do not contact. </strong>}
            {total > 0 && <>Has given {money(total)}. </>}
            {c.source}, {day(dayOf(c.created_at))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {digits && !c.do_not_contact && (
            <>
              <a href={`tel:${digits}`} className={secondary}>
                Call
              </a>
              <a href={`sms:${digits}`} className={secondary}>
                Text
              </a>
            </>
          )}
          {c.email && !c.do_not_contact && (
            <a href={`mailto:${c.email}`} className={secondary}>
              Email
            </a>
          )}
          {c.address && (
            <a
              href={mapUrl(place)}
              target="_blank"
              rel="noopener noreferrer"
              className={secondary}
            >
              Map
            </a>
          )}
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-5 xl:order-2">
          <section className={card} aria-labelledby="notes">
            <h2 id="notes" className={`${h2} mb-3`}>
              Notes
            </h2>
            <ActionForm action={addNote.bind(null, id)} submit="Add note" reset>
              <div className="grid gap-2 sm:grid-cols-[1fr_9rem]">
                <textarea
                  name="body"
                  rows={2}
                  required
                  maxLength={5000}
                  aria-label="Note"
                  placeholder="What did you talk about?"
                  className={`${input} resize-y`}
                />
                <select name="kind" aria-label="Kind of note" className={`${input} self-start`}>
                  {Object.entries(NOTE_KINDS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </ActionForm>
            <ul className="mt-4 divide-y divide-navy/10 empty:hidden">
              {notes.data.map((n) => (
                <li key={n.id} className="py-3 text-[0.9375rem]">
                  <p className="whitespace-pre-line [overflow-wrap:anywhere]">{n.body}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 text-sm text-slate">
                    <span>
                      {NOTE_KINDS[n.kind as keyof typeof NOTE_KINDS]}, {who(n.author)}, {dateTime(n.created_at)}
                    </span>
                    <DeleteButton action={deleteNote.bind(null, n.id)} confirm="Delete this note?" />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={card} aria-labelledby="gifts">
            <h2 id="gifts" className={h2}>
              Donations{total > 0 && ` (${money(total)})`}
            </h2>
            <ul className="mt-2 divide-y divide-navy/10 empty:hidden">
              {gifts.data.map((g) => (
                <li key={g.id} className="py-3 text-[0.9375rem]">
                  <p>
                    <strong className={g.refunded ? "line-through" : ""}>{money(g.amount_cents)}</strong>{" "}
                    <span className="text-slate">
                      {day(g.donated_on)}, {g.method}
                      {g.refunded && ", refunded"}
                      {g.thanked_at && !g.refunded && ", thanked"}
                    </span>
                  </p>
                  {g.note && <p className="text-slate [overflow-wrap:anywhere]">{g.note}</p>}
                  <div className="mt-1">
                    <GiftActions gift={g} />
                  </div>
                </li>
              ))}
            </ul>
            <details className="mt-3" open={gifts.data.length === 0 || undefined}>
              <summary className={quiet}>Add a donation</summary>
              <ActionForm action={addDonation.bind(null, id)} submit="Add donation" reset className="mt-3 grid gap-3">
                <GiftFields today={today()} />
              </ActionForm>
            </details>
          </section>

          <section className={card} aria-labelledby="tasks">
            <h2 id="tasks" className={`${h2} mb-3`}>
              Tasks
            </h2>
            <ul className="mb-4 grid gap-2 text-[0.9375rem] empty:hidden">
              {tasks.data.map((t) => (
                <li key={t.id}>
                  <Link href={`/admin/board?task=${t.id}`} className="font-semibold hover:text-teal-ink">
                    {t.title}
                  </Link>{" "}
                  <span className="text-slate">
                    {t.board_columns.name}
                    {t.due_on && `, due ${day(t.due_on)}`}
                  </span>
                </li>
              ))}
            </ul>
            <ActionForm action={addTaskFor.bind(null, id)} submit="Add task" reset>
              <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                <Field label="Task">
                  <input name="title" required maxLength={300} placeholder="Call back about hosting" autoComplete="off" className={input} />
                </Field>
                <Field label="Due" hint="(optional)">
                  <input name="due_on" type="date" className={input} />
                </Field>
              </div>
            </ActionForm>
          </section>

          <section className={card} aria-labelledby="signups">
            <h2 id="signups" className={h2}>
              Signups and yard signs
            </h2>
            <ul className="mt-2 divide-y divide-navy/10 empty:hidden">
              {signups.data.map((s) => (
                <li key={s.id} className="py-3 text-[0.9375rem]">
                  <p>
                    <strong>{s.type === "yard-sign" ? signCount(s.signs) : SIGNUP_TYPES[s.type as SignupType]}</strong>{" "}
                    <span className="text-slate">{s.type === "yard-sign" ? signStatus(s) : dateTime(s.created_at)}</span>
                  </p>
                  <p className="text-slate [overflow-wrap:anywhere]">
                    {[fullName(s), s.email, s.phone && phone(s.phone), s.address, s.zip].filter(Boolean).join(" · ")}
                  </p>
                  {s.message && <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">“{s.message}”</p>}
                  <div className="mt-1">
                    {s.type === "yard-sign" ? (
                      <SignActions s={s} />
                    ) : (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <form action={setSignup.bind(null, s.id, s.handled_at ? "not-handled" : "handled")}>
                          <Submit className={quiet}>{s.handled_at ? "Handled. Undo" : "Mark handled"}</Submit>
                        </form>
                        <DeleteButton action={deleteSignup.bind(null, s.id)} confirm="Delete this signup?" />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <details className="mt-3">
              <summary className={quiet}>Add a yard sign request</summary>
              <ActionForm action={addSignFor.bind(null, id)} submit="Add request" reset className="mt-3 grid gap-3">
                <SignFields address={c.address} zip={c.zip} />
                <NewSignFields />
              </ActionForm>
            </details>
          </section>
        </div>

        <section className={card} aria-labelledby="details">
          <h2 id="details" className={`${h2} mb-4`}>
            Details
          </h2>
          <ContactForm key={c.updated_at} contact={c} knownTags={tags.data.map((t) => t.tag)} />
          <div className="mt-6 border-t border-navy/10 pt-4">
            <DeleteButton action={deleteContact.bind(null, id)} label="Delete this contact" confirm="Delete this person, their notes and their signups?" />
          </div>
        </section>
      </div>
    </>
  );
}
