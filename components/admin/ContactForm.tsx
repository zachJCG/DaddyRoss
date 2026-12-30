"use client";

import { useState } from "react";
import { saveContact } from "@/app/admin/actions";
import { splitTags, STARTER_TAGS, SUPPORT, type Contact } from "@/lib/admin/format";
import { input } from "./styles";
import { ActionForm, Field } from "./ui";

export default function ContactForm({ contact, knownTags }: { contact?: Contact; knownTags: string[] }) {
  const c = contact;
  const [tags, setTags] = useState((c?.tags ?? []).join(", "));
  const has = splitTags(tags);
  const offer = [...new Set([...STARTER_TAGS, ...knownTags])].filter((t) => !has.includes(t)).slice(0, 12);
  const text = (name: keyof Contact, label: string, props: React.ComponentProps<"input"> = {}, className = "") => (
    <Field label={label} className={className}>
      <input name={name} defaultValue={(c?.[name] as string | null) ?? ""} autoComplete="off" className={input} {...props} />
    </Field>
  );

  return (
    <ActionForm action={saveContact.bind(null, c?.id ?? null)} submit={c ? "Save changes" : "Add contact"} className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {text("first_name", "First name", { maxLength: 100 }, "sm:col-span-3")}
        {text("last_name", "Last name", { maxLength: 100 }, "sm:col-span-3")}
        {text("email", "Email", { type: "email", maxLength: 200 }, "col-span-2 sm:col-span-3")}
        {text("phone", "Phone", { type: "tel", maxLength: 50 }, "col-span-2 sm:col-span-3")}
        {text("address", "Street address", { maxLength: 300 }, "col-span-2 sm:col-span-6")}
        {text("city", "City", { maxLength: 100 }, "col-span-2 sm:col-span-3")}
        {text("state", "State", { maxLength: 50 }, "sm:col-span-1")}
        {text("zip", "ZIP", { maxLength: 20, inputMode: "numeric" }, "sm:col-span-2")}
        {text("occupation", "Occupation", { maxLength: 200 }, "col-span-2 sm:col-span-3")}
        {text("employer", "Employer", { maxLength: 200 }, "col-span-2 sm:col-span-3")}
        <Field label="Support" className="col-span-2 sm:col-span-6">
          <select name="support" defaultValue={c?.support ?? ""} className={input}>
            <option value="">Not sure yet</option>
            {Object.entries(SUPPORT).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div>
        <Field label="Tags" hint="(separate with commas)">
          <input name="tags" value={tags} onChange={(e) => setTags(e.target.value)} autoComplete="off" className={input} />
        </Field>
        {offer.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {offer.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTags([...has, t].join(", "))}
                className="min-h-8 cursor-pointer rounded-full px-3 text-[0.8125rem] font-semibold text-slate ring-1 ring-inset ring-navy/20 hover:bg-navy/5"
              >
                + {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 text-[0.9375rem] font-semibold">
        <input type="checkbox" name="do_not_contact" defaultChecked={c?.do_not_contact} className="size-5 accent-[var(--color-teal-ink)]" />
        Do not contact
      </label>
    </ActionForm>
  );
}
