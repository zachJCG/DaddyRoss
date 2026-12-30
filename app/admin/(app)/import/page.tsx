import type { Metadata } from "next";
import Importer from "@/components/admin/Importer";
import { h1 } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/admin/auth";
import type { Params } from "@/lib/admin/contacts";

export const metadata: Metadata = { title: "Import" };

export default async function ImportPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const { what } = await searchParams;
  return (
    <>
      <h1 className={h1}>Import</h1>
      <p className="mt-2 max-w-2xl text-slate">
        Bring in a spreadsheet, ActBlue’s donation export or a Trello board. It’s safe to import the same file twice: people and
        donations already here aren’t added again.
      </p>
      <Importer start={what === "donations" || what === "trello" ? what : "contacts"} />
    </>
  );
}
