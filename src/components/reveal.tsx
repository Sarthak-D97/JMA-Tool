"use client";

import { useEffect } from "react";

// Opening a role or skill from another page: keep its row in view beside the detail.
// On a phone the detail replaces the list, so start at its top instead.
export function Reveal({ on }: { on: string }) {
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia("(max-width: 960px)").matches) window.scrollTo(0, 0);
    else [...document.querySelectorAll(".split [data-open]")].find((row) => row.checkVisibility())?.scrollIntoView({ block: "nearest" });
  }, [on]);
  return null;
}
