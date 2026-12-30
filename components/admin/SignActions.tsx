import { deleteSignup, setSignup, updateSign } from "@/app/admin/actions";
import { day, dayOf, type Signup } from "@/lib/admin/format";
import { MUNROE_FALLS_ZIP } from "@/lib/signup-types";
import { input, quiet } from "./styles";
import { ActionForm, DeleteButton, Field, Submit } from "./ui";

/** Where a request stands, like "Requested Dec 20, delivered Dec 28". */
export const signStatus = (s: Signup) =>
  [
    `${s.added_by ? "Added" : "Requested"} ${day(dayOf(s.created_at))}`,
    s.handled_at && `delivered ${day(dayOf(s.handled_at))}`,
    s.picked_up_at && `picked up ${day(dayOf(s.picked_up_at))}`,
  ]
    .filter(Boolean)
    .join(", ");

/** Where the sign goes and how many: the part every yard sign form shares. */
export function SignFields({ address, zip, signs = 1 }: { address?: string | null; zip?: string | null; signs?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Street address" className="col-span-2">
        <input name="address" required maxLength={300} defaultValue={address ?? ""} autoComplete="off" className={input} />
      </Field>
      <Field label="ZIP">
        <input name="zip" required maxLength={10} inputMode="numeric" defaultValue={zip || MUNROE_FALLS_ZIP} autoComplete="off" className={input} />
      </Field>
      <Field label="Signs">
        <input name="signs" type="number" required min={1} max={100} defaultValue={signs} className={input} />
      </Field>
    </div>
  );
}

/** The rest of the form for a new request. */
export function NewSignFields() {
  return (
    <>
      <Field label="Note" hint="(optional)">
        <input name="message" maxLength={2000} placeholder="By the driveway, not the tree lawn" autoComplete="off" className={input} />
      </Field>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="delivered" className="size-4 accent-teal-ink" />
        It’s already in their yard
      </label>
    </>
  );
}

/** What you can do with one yard sign request. */
export default function SignActions({ s }: { s: Signup }) {
  const step = (change: Parameters<typeof setSignup>[1], label: string) => (
    <form action={setSignup.bind(null, s.id, change)}>
      <Submit className={quiet}>{label}</Submit>
    </form>
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {!s.handled_at && step("handled", "Mark delivered")}
        {s.handled_at && !s.picked_up_at && (
          <>
            {step("picked-up", "Mark picked up")}
            {step("not-handled", "Undo delivered")}
          </>
        )}
        {s.picked_up_at && step("not-picked-up", "Undo picked up")}
        <DeleteButton action={deleteSignup.bind(null, s.id)} confirm="Delete this request?" />
      </div>
      {!s.picked_up_at && (
        <details className="mt-1">
          <summary className={quiet}>Edit address or number of signs</summary>
          <ActionForm action={updateSign.bind(null, s.id)} submit="Save" className="mb-2 mt-3 grid max-w-md gap-3">
            <SignFields address={s.address} zip={s.zip} signs={s.signs} />
          </ActionForm>
        </details>
      )}
    </>
  );
}
