import type { Metadata } from "next";
import Board from "@/components/admin/Board";
import { requireAdmin } from "@/lib/admin/auth";
import type { Params } from "@/lib/admin/contacts";
import { fullName, today } from "@/lib/admin/format";

export const metadata: Metadata = { title: "Board" };

export default async function BoardPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { db, team } = await requireAdmin();
  const { task } = await searchParams;
  const [columns, tasks] = await Promise.all([
    db.from("board_columns").select("*").order("position").order("created_at").throwOnError(),
    db.from("tasks").select("*, contacts(first_name, last_name, email, phone)").order("position").order("created_at").limit(1000).throwOnError(),
  ]);
  return (
    <Board
      columns={columns.data}
      tasks={tasks.data.map(({ contacts, ...t }) => ({ ...t, person: contacts && fullName(contacts) }))}
      team={team}
      today={today()}
      openTask={typeof task === "string" ? task : undefined}
    />
  );
}
