import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SiteChrome from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteChrome>
      <PageHeader
        floaty
        label="404"
        title="We couldn’t find that page"
        lead="It may have moved. These will get you back on track."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Go to the home page
          </Link>
          <Link href="/about" className="btn btn-secondary">
            About Ross
          </Link>
        </div>
      </PageHeader>
    </SiteChrome>
  );
}
