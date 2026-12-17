import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Thank You", robots: { index: false } };

export default function Thanks() {
  return (
    <>
      <PageHeader label="Get Involved" title="Thank you!" lead="We got your note. Someone from the campaign will be in touch soon." />
      <section className="section bg-paper">
        <div className="wrap">
          <Link href="/" className="btn btn-navy">Back to Home</Link>
        </div>
      </section>
    </>
  );
}
