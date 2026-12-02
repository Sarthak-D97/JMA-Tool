"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Option = { label: string; href: string };

// Each option carries its full address, so the server stays the only place that builds filter links.
export function Picker({ label, value, options, className }: { label: string; value: string; options: Option[]; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={`picker ${className ?? ""}`} data-pending={pending || undefined}>
      <span>{label}</span>
      <select value={value} disabled={options.length < 2} onChange={(e) => start(() => router.push(e.target.value, { scroll: false }))}>
        {options.map((o) => (
          <option key={o.href} value={o.href}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
