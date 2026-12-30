import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "../actions";
import Logo from "@/components/Logo";
import { SignInForm } from "@/components/admin/ui";
import { currentAdmin } from "@/lib/admin/auth";
import { supabaseEnv } from "@/lib/supabase-env";

export const metadata: Metadata = { title: "Sign In" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const ready = Boolean(supabaseEnv());
  // A login check that fails here shouldn't stop someone from signing in.
  if (ready && (await currentAdmin().catch(() => undefined))) redirect("/admin");
  return (
    <main id="main" className="grid flex-1 place-items-center bg-navy px-4 py-12 text-base leading-normal">
      <div className="w-full max-w-sm">
        <Logo variant="reverse" width={200} className="mx-auto h-auto w-[200px]" />
        <div className="mt-8 rounded-2xl bg-white p-6 sm:p-8">
          <h1 className="mb-5 text-xl font-bold">Campaign admin</h1>
          {ready ? (
            <SignInForm action={signIn} next={typeof next === "string" ? next : undefined} />
          ) : (
            <p className="text-slate">The campaign database isn’t connected yet.</p>
          )}
        </div>
      </div>
    </main>
  );
}
