import { Analytics } from "@vercel/analytics/next";
import Header from "./Header";
import Footer from "./Footer";

/** The public site's header, footer and visit counter. /admin has its own (app/admin). */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Analytics />
    </>
  );
}
