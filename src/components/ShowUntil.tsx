"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * Shows `children` until the given moment, then `fallback`. The site is static,
 * so this lets breaking news step down on time without a new publish.
 */
export function ShowUntil({
  until,
  children,
  fallback = null,
}: {
  until: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const check = () => setExpired(Date.now() >= Date.parse(until));
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [until]);

  return <>{expired ? fallback : children}</>;
}
