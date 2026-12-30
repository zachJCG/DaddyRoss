import Link from "next/link";
import Logo from "@/components/Logo";
import AdminNav from "@/components/admin/AdminNav";
import { Icon } from "@/components/admin/icons";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const { me } = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col text-base leading-normal lg:flex-row">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-navy px-4 py-3 text-white lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:px-4 lg:py-6">
        <Link href="/admin" className="flex items-center gap-3 lg:grid lg:gap-2 lg:px-3">
          <Logo variant="wordmarkReverse" width={96} alt="Ross for Mayor" className="h-auto w-[84px] lg:w-[104px]" />
          <span className="text-sm font-semibold text-mist">Campaign Admin</span>
        </Link>
        <nav aria-label="Admin" className="hidden lg:block">
          <AdminNav variant="side" />
        </nav>
        <Link
          href="/admin/account"
          className="flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-white/85 hover:text-white lg:mt-auto lg:px-3"
        >
          <Icon name="account" />
          {me.name}
        </Link>
      </header>

      <main id="main" className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-9">
        <div className="mx-auto max-w-[72rem]">{children}</div>
      </main>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 bg-navy pb-[env(safe-area-inset-bottom)] lg:hidden">
        <AdminNav variant="bottom" />
      </nav>
    </div>
  );
}
