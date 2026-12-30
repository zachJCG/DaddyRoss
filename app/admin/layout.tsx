import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Campaign Admin", template: "%s | Campaign Admin" },
  description: "Private campaign tools.",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};
export const viewport: Viewport = { themeColor: "#001842" };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
