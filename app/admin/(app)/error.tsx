"use client";

import { h1, primary } from "@/components/admin/styles";

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="max-w-lg">
      <h1 className={h1}>Something went wrong</h1>
      <p className="mt-3 text-slate">
        The page couldn’t load or save just now. If this keeps happening, the database may be paused: Supabase does that on the free
        plan after about a week with no activity, and it can be restarted from the Supabase dashboard.
      </p>
      <button type="button" className={`${primary} mt-6`} onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
