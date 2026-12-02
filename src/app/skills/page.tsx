import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bar, Bars, Change, ChangeNote, Openings, SortHead } from "@/components/cells.tsx";
import { Reveal } from "@/components/reveal.tsx";
import { Loading, NoReport, Shell } from "@/components/shell.tsx";
import { number, percent } from "@/lib/format.ts";
import { href, readView, type SearchParams } from "@/lib/view.ts";

export const metadata: Metadata = { title: "Skills" };

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<Loading />}><Skills searchParams={searchParams} /></Suspense>;
}

const SHOWN = 50;

async function Skills({ searchParams }: { searchParams: SearchParams }) {
  const view = await readView(searchParams);
  if (!view) return <NoReport />;
  const { analysis: a, params, field, portal } = view;
  const picked = a.skills.find((s) => s.name === params.skill);
  const kind = picked?.kind ?? (params.kind === "workplace" ? "workplace" : "job");
  const sort = params.sort === "change" ? "change" : "companies";
  const all = a.skills.filter((s) => s.kind === kind);
  const list = all.slice(0, SHOWN).sort((x, y) => (sort === "change" ? (y.change?.by ?? -9) - (x.change?.by ?? -9) : y.companies - x.companies));
  const rest = all.slice(SHOWN).filter((s) => s.companies >= 2);
  const open = picked ?? list[0];

  return (
    <Shell path="/skills" view={view} title="Skills">
      <nav className="switch" aria-label="Kind of skill">
        <Link href={href("/skills", params, { kind: undefined, skill: undefined })} scroll={false} aria-current={kind === "job" || undefined}>Job skills</Link>
        <Link href={href("/skills", params, { kind: "workplace", skill: undefined })} scroll={false} aria-current={kind === "workplace" || undefined}>Workplace and language</Link>
      </nav>
      {!open ? <p className="note">These openings list no skills of this kind.</p> : (
        <div className="split" data-picked={Boolean(picked)}>
          <section className="list" aria-label="Skills">
            {a.comparedWith && <ChangeNote />}
            <table>
              <thead>
                <tr>
                  <th scope="col">Skill</th>
                  <SortHead label="Companies asking" by="companies" sort={sort} path="/skills" params={params} />
                  <th scope="col" className="right">Share</th>
                  {a.comparedWith && <SortHead label="Change, pts" by="change" sort={sort} path="/skills" params={params} />}
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.name} data-open={s === open || undefined}>
                    <th scope="row"><Link className="row" href={href("/skills", params, { skill: s.name })} scroll={false} aria-current={s === open || undefined}>{s.name}</Link></th>
                    <td className="right"><span className="meter"><Bar value={s.companies} max={all[0].companies} />{number(s.companies)}</span></td>
                    <td className="right">{percent(s.share)}</td>
                    {a.comparedWith && <td className="right"><Change value={s.change} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {rest.length > 0 && (
              <details className="rare" open={Boolean(picked && rest.includes(picked))}>
                <summary>{rest.length} less common skills</summary>
                <p>{rest.map((s) => <Link key={s.name} href={href("/skills", params, { skill: s.name })} scroll={false} data-open={s === picked || undefined} aria-current={s === picked || undefined}>{s.name}</Link>)}</p>
              </details>
            )}
          </section>

          <aside className="detail" aria-labelledby="open-skill">
            <Reveal on={picked?.name ?? ""} />
            <Link className="back" href={href("/skills", params, { skill: undefined, kind: kind === "workplace" ? "workplace" : undefined })} scroll={false}>All skills</Link>
            <h2 id="open-skill">{open.name}</h2>
            <dl>
              <div><dt>Companies asking</dt><dd>{number(open.companies)} <span>{percent(open.share)} of those that list skills</span></dd></div>
              {a.comparedWith && <div><dt>Change in share</dt><dd><Change value={open.change} /></dd></div>}
            </dl>
            {open.companies < 10 && <p className="caution">Only {open.companies} {open.companies === 1 ? "company" : "companies"}, so treat the percentages as a hint.</p>}
            <h3>Roles that ask for it</h3>
            <p className="note">How many of these {number(open.companies)} {open.companies === 1 ? "company hires" : "companies hire"} for each role</p>
            <Bars rows={open.roles} link={(name) => href("/roles", { week: params.week, field, portal }, { role: name })} />
            <Openings jobs={open.examples} />
          </aside>
        </div>
      )}
    </Shell>
  );
}
