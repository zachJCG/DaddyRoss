import { METHODS } from "@/lib/admin/format";
import { input } from "./styles";
import { Field } from "./ui";

/** Amount, date, method and note: the part every donation form shares. */
export default function GiftFields({ today }: { today: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Field label="Amount">
        <input name="amount" inputMode="decimal" required placeholder="25" autoComplete="off" className={input} />
      </Field>
      <Field label="Date">
        <input name="donated_on" type="date" required defaultValue={today} max={today} className={input} />
      </Field>
      <Field label="Method" className="col-span-2 sm:col-span-1">
        <select name="method" defaultValue="Check" className={input}>
          {METHODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </Field>
      <Field label="Note" hint="(optional)" className="col-span-2 sm:col-span-3">
        <input name="note" maxLength={1000} placeholder="Check number, event, anything useful" autoComplete="off" className={input} />
      </Field>
    </div>
  );
}
