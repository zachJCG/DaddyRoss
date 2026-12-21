"use client";

import { useEffect, useState } from "react";

// False until the first page has hydrated. The first page paints straight from
// the server HTML; pages reached by in-app navigation get a short fade-up.
let hydrated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => hydrated);
  useEffect(() => {
    hydrated = true;
  }, []);
  return <div className={animate ? "page-in" : undefined}>{children}</div>;
}
