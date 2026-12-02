import Link from "next/link";
import { href, type Params } from "@/lib/view.ts";
import type { Change as ChangeValue, Example, Share } from "@/lib/analyse.ts";
import { age, number, percent, points } from "@/lib/format.ts";

export const Bar = ({ value, max }: { value: number; max: number }) => (
  <span className="track" aria-hidden="true"><i style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }} /></span>
);

export function Change({ value }: { value: ChangeValue }) {
  if (!value) return <span className="quiet" title="Fewer than 10 companies in both reports">Too few</span>;
  const way = !value.clear ? "flat" : value.by > 0 ? "up" : "down";
  return (
    <span className={`change ${way}`} title={value.clear ? undefined : "Within normal week-to-week variation"}>
      {way !== "flat" && <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true"><path d={way === "up" ? "M4.5 1 8 7.5H1z" : "M4.5 8 1 1.5h7z"} fill="currentColor" /></svg>}
      {points(value.by)}
    </span>
  );
}

export const ChangeNote = () => <p className="note change-note">Change is the gain or loss in share of companies, in percentage points. Grey is normal week-to-week variation.</p>;

export const Bars = ({ rows, link }: { rows: Share[]; link: (name: string) => string }) => (
  <ul className="bars">
    {rows.map((r) => (
      <li key={r.name}>
        <Link href={link(r.name)}>{r.name}</Link>
        <Bar value={r.share} max={1} />
        <span className="num">{number(r.companies)}<span className="sr"> companies, </span></span>
        <span className="num">{percent(r.share)}</span>
      </li>
    ))}
  </ul>
);

export const Openings = ({ jobs }: { jobs: Example[] }) => (
  <>
    <h3>Example openings</h3>
    <ul className="jobs">
      {jobs.map((j) => (
        <li key={j.url}>
          <a href={j.url} target="_blank" rel="noreferrer">{j.title}<span className="sr"> (opens {j.portal})</span></a>
          <span>{[j.company, j.portal, age(j.days)].filter(Boolean).join(", ")}</span>
        </li>
      ))}
    </ul>
  </>
);

export function SortHead({ label, by, sort, path, params }: { label: string; by: string; sort: string; path: string; params: Params }) {
  const on = sort === by;
  return (
    <th scope="col" className="right" aria-sort={on ? "descending" : "none"}>
      <Link href={href(path, params, { sort: by === "companies" ? undefined : by })} scroll={false}>
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M4 7 .8 2h6.4z" fill="currentColor" /></svg>
        {label}
      </Link>
    </th>
  );
}
