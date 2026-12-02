import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bar, Bars, Change, ChangeNote, Openings, SortHead } from "@/components/cells.tsx";
import { Reveal } from "@/components/reveal.tsx";
import { Loading, NoReport, Shell } from "@/components/shell.tsx";
import type { RoleStat } from "@/lib/analyse.ts";
import { number, pay, percent } from "@/lib/format.ts";
import { href, readView, type SearchParams } from "@/lib/view.ts";

export const metadata: Metadata = { title: "Roles" };

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<Loading />}><Roles searchParams={searchParams} /></Suspense>;
}

const SORTS: Record<string, (r: RoleStat) => number> = { companies: (r) => r.companies, change: (r) => r.change?.by ?? -9, pay: (r) => r.pay?.[1] ?? 0 };

async function Roles({ searchParams }: { searchParams: SearchParams }) {
  const view = await readView(searchParams);
  if (!view) return <NoReport />;
  const { analysis: a, params, field, portal } = view;
  const sort = params.sort && params.sort in SORTS ? params.sort : "companies";
  const common = a.roles.filter((r) => r.companies >= 3).sort((x, y) => SORTS[sort](y) - SORTS[sort](x));
  const rare = a.roles.filter((r) => r.companies < 3);
  // A field with only rare roles still needs a table.
  const list = common.length ? common : rare;
  const picked = a.roles.find((r) => r.name === params.role);
  const open = picked ?? list[0];
  const max = Math.max(...list.map((r) => r.companies));

  return (
    <Shell path="/roles" view={view} title="Roles">
      <div className="split" data-picked={Boolean(picked)}>
        <section className="list" aria-label="Roles">
          {a.comparedWith && <ChangeNote />}
          <table>
            <thead>
              <tr>
                <th scope="col">Role</th>
                <SortHead label="Companies" by="companies" sort={sort} path="/roles" params={params} />
                {a.comparedWith && <SortHead label="Change, pts" by="change" sort={sort} path="/roles" params={params} />}
                <SortHead label="Typical pay" by="pay" sort={sort} path="/roles" params={params} />
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.name} data-open={r === open || undefined}>
                  <th scope="row">
                    <Link className="row" href={href("/roles", params, { role: r.name })} scroll={false} aria-current={r === open || undefined}>{r.name}</Link>
                    {!field && <span>{r.field}</span>}
                  </th>
                  <td className="right"><span className="meter"><Bar value={r.companies} max={max} />{number(r.companies)}</span></td>
                  {a.comparedWith && <td className="right"><Change value={r.change} /></td>}
                  <td className="right">{pay(r.pay) ?? <span className="quiet">Not listed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {common.length > 0 && rare.length > 0 && (
            <details className="rare" open={Boolean(picked && rare.includes(picked))}>
              <summary>{rare.length} more {rare.length === 1 ? "role" : "roles"} at only one or two companies</summary>
              <p>{rare.map((r) => <Link key={r.name} href={href("/roles", params, { role: r.name })} scroll={false} data-open={r === picked || undefined} aria-current={r === picked || undefined}>{r.name}</Link>)}</p>
            </details>
          )}
        </section>

        <aside className="detail" aria-labelledby="open-role">
          <Reveal on={picked?.name ?? ""} />
          <Link className="back" href={href("/roles", params, { role: undefined })} scroll={false}>All roles</Link>
          <h2 id="open-role">{open.name}</h2>
          <dl>
            <div><dt>Companies hiring</dt><dd>{number(open.companies)} <span>{percent(open.share)} of {field ? "this field" : "companies"}</span></dd></div>
            <div><dt>Typical pay</dt><dd>{pay(open.pay) ?? <span>Not listed often enough</span>}</dd></div>
            {a.comparedWith && <div><dt>Change in share</dt><dd><Change value={open.change} /></dd></div>}
          </dl>
          {open.listing > 0 && open.listing < 10 && <p className="caution">Only {open.listing} {open.listing === 1 ? "company lists" : "companies list"} skills, so treat the percentages as a hint.</p>}

          <h3>Skills to teach</h3>
          {open.skills.length ? (
            <>
              <p className="note">How many of the {number(open.listing)} {open.listing === 1 ? "company" : "companies"} that list skills for this role ask for each</p>
              <Bars rows={open.skills} link={(name) => href("/skills", { week: params.week, field, portal }, { skill: name })} />
            </>
          ) : <p className="note">These openings list no job skills.</p>}

          {open.workplace.length > 0 && <><h3>Also expected</h3><p>{open.workplace.map((s) => `${s.name} ${percent(s.share)}`).join(", ")}</p></>}
          {open.cities.length > 0 && <><h3>Where</h3><p>{open.cities.map((c) => `${c.name} ${percent(c.share)}`).join(", ")}</p></>}

          <Openings jobs={open.examples} />
        </aside>
      </div>
    </Shell>
  );
}
