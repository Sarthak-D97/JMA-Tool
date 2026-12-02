import Link from "next/link";
import { and, day, number, SOURCE_NAME } from "@/lib/format.ts";
import { href, type View } from "@/lib/view.ts";
import { Picker } from "./picker.tsx";

export const Mark = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <rect x="1" y="2" width="18" height="4" rx="1" fill="#f4b740" />
    <rect x="1" y="8" width="12" height="4" rx="1" fill="#fff" />
    <rect x="1" y="14" width="7" height="4" rx="1" fill="#fff" />
  </svg>
);

const TABS = { "/": "Overview", "/roles": "Roles", "/skills": "Skills" } as const;
export type Path = keyof typeof TABS;

export function Shell({ path, view, title, children }: { path: Path; view: View; title: string; children: React.ReactNode }) {
  const { params, weeks, date, field, portal, analysis: a, sources } = view;
  // A picked role or skill belongs to the old filter, so changing a filter drops it.
  const filter = { ...params, role: undefined, skill: undefined };
  const keep = { week: params.week, field, portal };
  const to = (name?: string) => href(path, filter, { field: name });
  const fields = [{ label: "All fields", href: to() }, ...a.groups.flatMap((g) => [
    { label: `${g.name} (${number(g.companies)})`, href: to(g.name) },
    ...g.fields.map((f) => ({ label: `\u2003${f.name} (${number(f.companies)})`, href: to(f.name) })),
  ])];
  const portals = [{ label: "All portals", href: href(path, filter, { portal: undefined }) }, ...a.portals.map((p) => ({ label: `${p.name} (${number(p.listings)})`, href: href(path, filter, { portal: p.name }) }))];
  const most = Math.max(1, ...a.groups.flatMap((g) => g.fields.map((f) => f.companies)));
  const read = sources.filter((s) => s.ok);
  const missing = sources.filter((s) => !s.ok);
  const unconnected = missing.every((s) => s.note === "not connected");

  // Next keeps visited pages in the document, hidden, so ids must differ between pages.
  const mainId = `main-${TABS[path].toLowerCase()}`;

  return (
    <>
      <a className="skip" href={`#${mainId}`}>Skip to the report</a>
      <header className="bar">
        <Link href="/" className="brand"><Mark />Fresher Index</Link>
        <nav aria-label="Report sections">
          {(Object.keys(TABS) as Path[]).map((p) => (
            <Link key={p} href={href(p, keep)} aria-current={p === path ? "page" : undefined}>{TABS[p]}</Link>
          ))}
        </nav>
        <Picker className="on-dark" label="Report" value={href(path, filter, { week: params.week })} options={weeks.map((w, i) => ({ label: day(w), href: href(path, filter, { week: i ? w : undefined }) }))} />
      </header>
      <div className="frame">
        <aside className="rail">
          <h2>Field</h2>
          <Link className="group" href={to()} scroll={false} aria-current={!field || undefined}><span>All fields</span></Link>
          {a.groups.map((g) => (
            <div key={g.name}>
              <Link className="group" href={to(g.name)} scroll={false} aria-current={g.name === field || undefined}><span>{g.name}</span><span className="num">{number(g.companies)}</span></Link>
              <ul>
                {g.fields.map((f) => (
                  <li key={f.name}>
                    <Link href={to(f.name)} scroll={false} aria-current={f.name === field || undefined}>
                      <span>{f.name}</span>
                      <span className="num">{number(f.companies)}</span>
                      <i style={{ width: `${(f.companies / most) * 100}%` }} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p>Companies hiring freshers in each field. A company can appear in several.</p>
        </aside>
        <main id={mainId} tabIndex={-1}>
          <div className="head">
            <div>
              <h1>{title}</h1>
              <p className="lead">
                {a.companies
                  ? <>{number(a.companies)} {a.companies === 1 ? "company is" : "companies are"} hiring freshers for {number(a.listings)} {a.listings === 1 ? "opening" : "openings"}{field ? ` in ${field}` : ""} on {portal ?? and(read.map((s) => SOURCE_NAME[s.id]))}, {day(date, true)}.</>
                  : <>Report of {day(date, true)}.</>}
                {!portal && missing.length > 0 && <> {and(missing.map((s) => SOURCE_NAME[s.id]))} {unconnected ? "are not connected yet" : "could not be read this time"}, so this is not the whole market.</>}
              </p>
            </div>
            <div className="pickers">
              <Picker className="phone" label="Field" value={href(path, filter)} options={fields} />
              <Picker label="Portal" value={href(path, filter)} options={portals} />
            </div>
          </div>
          {a.companies ? children : (
            <div className="empty">
              <h2>No openings match both filters</h2>
              <p>{portal} has no fresher openings in {field} in this report.</p>
              <Link className="button" href={href(path, filter, { portal: undefined })}>Show all portals</Link>
            </div>
          )}
          <section className="method">
            <h2>How this is counted</h2>
            <p>
              Each company counts once per role or skill, however many openings it posts. Roles are grouped from job titles, so
              &ldquo;BDE&rdquo; and &ldquo;Business Development Associate&rdquo; are one role. Skills are the ones employers list. Internships and senior titles are left out. Tech means software and IT, data and AI, and core engineering; everything else is non-tech.
              {a.comparedWith && <> Change is the difference in share of companies since {day(a.comparedWith)}, in percentage points. Grey changes are within normal week-to-week variation.</>}
            </p>
            <ul>
              {sources.map((s) => (
                <li key={s.id}>
                  <strong>{SOURCE_NAME[s.id]}</strong>{" "}
                  {s.ok ? `${number(s.jobs)} openings read` : s.note === "not connected" ? "Not connected yet" : `Could not be read this time (${s.note})`}
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </>
  );
}

export function NoReport() {
  return (
    <>
      <header className="bar"><span className="brand"><Mark />Fresher Index</span></header>
      <main className="first">
        <h1>No report yet</h1>
        <p className="lead">The first report is built on Friday evening and emailed to your team. To build it now, run this with your own address and secret:</p>
        <pre><code>{'curl -H "Authorization: Bearer $CRON_SECRET" https://your-site/api/report'}</code></pre>
        <p>It takes about two minutes. Then reload this page.</p>
      </main>
    </>
  );
}

export const Loading = () => (
  <>
    <header className="bar"><span className="brand"><Mark />Fresher Index</span></header>
    <div className="frame" aria-busy="true">
      <aside className="rail" />
      <main><p className="sr">Loading the report</p><div className="bone title" /><div className="bone" /><div className="bone block" /></main>
    </div>
  </>
);
