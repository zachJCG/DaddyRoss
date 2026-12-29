import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Thank You", robots: { index: false } };

export default function Thanks() {
  return (
    <PageHeader
      label="Get involved"
      title="Thank you!"
      floaty
      lead="We got your note. Someone from the campaign will be in touch soon."
    >
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the home page
        </Link>
      </div>
    </PageHeader>
  );
}
