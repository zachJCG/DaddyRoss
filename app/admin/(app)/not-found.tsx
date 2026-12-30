import Link from "next/link";
import { h1, primary } from "@/components/admin/styles";

export default function AdminNotFound() {
  return (
    <>
      <h1 className={h1}>That page isn’t here</h1>
      <p className="mt-3 text-slate">It may have been deleted.</p>
      <Link href="/admin/contacts" className={`${primary} mt-6`}>
        Go to contacts
      </Link>
    </>
  );
}
