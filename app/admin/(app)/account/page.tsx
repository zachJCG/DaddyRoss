import type { Metadata } from "next";
import { changePassword, signOut } from "@/app/admin/actions";
import { card, h1, h2, input, secondary } from "@/components/admin/styles";
import { ActionForm, Field, Submit } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Account" };

export default async function Account() {
  const { me, team } = await requireAdmin();
  return (
    <div className="max-w-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Account</h1>
        <form action={signOut}>
          <Submit busy="Signing out…" className={secondary}>
            Sign out
          </Submit>
        </form>
      </div>
      <p className="mt-2 text-slate [overflow-wrap:anywhere]">Signed in as {me.email}</p>

      <section className={`${card} mt-6`} aria-labelledby="password">
        <h2 id="password" className={`${h2} mb-4`}>
          Change password
        </h2>
        <ActionForm action={changePassword} submit="Change password" reset>
          <Field label="Current password">
            <input name="current" type="password" autoComplete="current-password" required className={input} />
          </Field>
          <Field label="New password" hint="(at least 10 characters)">
            <input name="password" type="password" autoComplete="new-password" required minLength={10} className={input} />
          </Field>
          <Field label="New password again">
            <input name="again" type="password" autoComplete="new-password" required minLength={10} className={input} />
          </Field>
        </ActionForm>
      </section>

      <section className={`${card} mt-5`} aria-labelledby="team">
        <h2 id="team" className={h2}>
          Who has access
        </h2>
        <ul className="mt-2 divide-y divide-navy/10">
          {team.map((a) => (
            <li key={a.email} className="py-2.5 text-[0.9375rem]">
              <strong>{a.name}</strong> <span className="text-slate [overflow-wrap:anywhere]">{a.email}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
