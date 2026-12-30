import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/admin/ContactForm";
import { card, h1, quiet } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add Contact" };

export default async function NewContact() {
  const { db } = await requireAdmin();
  const { data: tags } = await db.rpc("contact_tags").throwOnError();
  return (
    <div className="max-w-2xl">
      <Link href="/admin/contacts" className={quiet}>
        All contacts
      </Link>
      <h1 className={`${h1} mb-5 mt-2`}>Add contact</h1>
      <div className={card}>
        <ContactForm knownTags={tags.map((t) => t.tag)} />
      </div>
    </div>
  );
}
