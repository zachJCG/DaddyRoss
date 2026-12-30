import Link from "next/link";
import { deleteSignup, setSignup } from "@/app/admin/actions";
import { dateTime, fullName, phone, type Signup } from "@/lib/admin/format";
import { SIGNUP_TYPES, type SignupType } from "@/lib/signup-types";
import { quiet } from "./styles";
import { DeleteButton, Submit } from "./ui";

/** A signup, with whether the person asked not to be contacted since. */
export type SignupRow = Signup & { contacts: { do_not_contact: boolean } | null };

export function PersonLink({ s }: { s: Signup }) {
  if (!s.contact_id) return <span className="font-bold [overflow-wrap:anywhere]">{fullName(s)}</span>;
  return (
    <Link href={`/admin/contacts/${s.contact_id}`} className="font-bold [overflow-wrap:anywhere] hover:text-teal-ink">
      {fullName(s)}
    </Link>
  );
}

/** Their email and phone, ready to tap. */
export function Reach({ s }: { s: SignupRow }) {
  if (s.contacts?.do_not_contact) return <p className="font-semibold">Do not contact</p>;
  if (!s.email && !s.phone) return null;
  return (
    <p className="flex flex-wrap gap-x-4 text-slate">
      {s.phone && (
        <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-teal-ink">
          {phone(s.phone)}
        </a>
      )}
      {s.email && (
        <a href={`mailto:${s.email}`} className="[overflow-wrap:anywhere] hover:text-teal-ink">
          {s.email}
        </a>
      )}
    </p>
  );
}

/** One volunteer, host or updates signup from the Get Involved form. */
export default function SignupItem({ s, canDelete = false }: { s: SignupRow; canDelete?: boolean }) {
  return (
    <li className="py-3 text-[0.9375rem]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <PersonLink s={s} />
        <span className="text-sm text-slate">{dateTime(s.created_at)}</span>
      </div>
      <p className="font-semibold text-teal-ink">{SIGNUP_TYPES[s.type as SignupType]}</p>
      <Reach s={s} />
      {s.address && <p className="text-slate [overflow-wrap:anywhere]">{[s.address, s.zip].filter(Boolean).join(", ")}</p>}
      {s.message && <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">“{s.message}”</p>}
      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
        <form action={setSignup.bind(null, s.id, s.handled_at ? "not-handled" : "handled")}>
          <Submit className={quiet}>{s.handled_at ? "Handled. Undo" : "Mark handled"}</Submit>
        </form>
        {canDelete && <DeleteButton action={deleteSignup.bind(null, s.id)} confirm="Delete this signup?" />}
      </div>
    </li>
  );
}
