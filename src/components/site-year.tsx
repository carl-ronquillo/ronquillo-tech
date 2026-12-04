"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
// Server and hydration render use this constant; the client then reads the
// real year without causing a hydration mismatch.
const SERVER_YEAR = 2026;

export function SiteYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => SERVER_YEAR
  );
  return <span suppressHydrationWarning>{year}</span>;
}
