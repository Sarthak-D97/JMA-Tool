import Link from "next/link";
import { Suspense } from "react";
import { Bar, Change, ChangeNote } from "@/components/cells.tsx";
import { Loading, NoReport, Shell } from "@/components/shell.tsx";
import { rising } from "@/lib/analyse.ts";
import { day, number, pay, percent } from "@/lib/format.ts";
import { href, readView, type SearchParams } from "@/lib/view.ts";

// Shade steps of the skill map. Fixed steps keep every printed figure readable on its shade.
const STEPS = [0.05, 0.15, 0.35, 0.6, 0.85];

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<Loading />}><Overview searchParams={searchParams} /></Suspense>;
}

async function Overview({ searchParams }: { searchParams: SearchParams }) {
  const view = await readView(searchParams);
  if (!view) return <NoReport />;
  const { analysis: a, field, portal } = view;
  const keep = { week: view.params.week, field, portal };
  const roles = a.roles.slice(0, 10);
  const jobSkills = a.skills.filter((s) => s.kind === "job");
  const skills = jobSkills.slice(0, 10);
  const up = { roles: rising(a.roles, 5), skills: rising(jobSkills, 5) };

  return (
    <Shell path="/" view={view} title="What employers want from freshers">
      <div className="pair">
        <section aria-labelledby="roles">
          <div className="over"><h2 id="roles">Most hired roles</h2><Link href={href("/roles", keep)}>All roles</Link></div>
          <table>
            <thead><tr><th scope="col">Role</th><th scope="col" className="right">Companies</th>{a.comparedWith && <th scope="col" className="right">Change, pts</th>}<th scope="col" className="right">Typical pay</th></tr></thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.name}>
                  <th scope="row"><Link className="row" href={href("/roles", keep, { role: r.name })}>{r.name}</Link></th>
                  <td className="right"><span className="meter"><Bar value={r.companies} max={roles[0].companies} />{number(r.companies)}</span></td>
                  {a.comparedWith && <td className="right"><Change value={r.change} /></td>}
                  <td className="right">{pay(r.pay) ?? <span className="quiet">Not listed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="skills">
          <div className="over"><h2 id="skills">Most wanted job skills</h2><Link href={href("/skills", keep)}>All skills</Link></div>
          <table>
            <thead><tr><th scope="col">Skill</th><th scope="col" className="right">Share of companies</th>{a.comparedWith && <th scope="col" className="right">Change, pts</th>}</tr></thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.name}>
                  <th scope="row"><Link className="row" href={href("/skills", keep, { skill: s.name })}>{s.name}</Link></th>
                  <td className="right"><span className="meter"><Bar value={s.share} max={skills[0].share} />{percent(s.share)}</span></td>
                  {a.comparedWith && <td className="right"><Change value={s.change} /></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {a.comparedWith && <ChangeNote />}

      <section className="block" aria-labelledby="rising">
        <h2 id="rising">{a.comparedWith ? `Rising since ${day(a.comparedWith)}` : "Rising"}</h2>
        {!a.comparedWith ? <p className="note">Rising roles and skills appear here from the second weekly report, once there is a week to compare with.</p>
          : !up.roles.length && !up.skills.length ? <p className="note">No role or skill rose by more than its normal week-to-week variation.</p>
          : (
            <div className="pair">
              {([["Roles", "/roles", "role", up.roles], ["Job skills", "/skills", "skill", up.skills]] as const).map(([label, path, key, list]) => (
                <div key={label}>
                  <h3>{label}</h3>
                  {list.length ? (
                    <ul className="risers">
                      {list.map((s) => <li key={s.name}><Link href={href(path, keep, { [key]: s.name })}>{s.name}</Link><Change value={s.change} /></li>)}
                    </ul>
                  ) : <p className="note">None rose by more than normal variation.</p>}
                </div>
              ))}
            </div>
          )}
      </section>

      {a.map.rows.length > 1 && (
        <section className="block" aria-labelledby="map">
          <h2 id="map">Skill map</h2>
          <p className="note">
            {field ? `Top roles in ${field}` : "The leading role in each field"}, and the share of their companies asking for each skill. A dark column is one skill that serves many roles. Blank means under 5%, or only one company.
          </p>
          <div className="scroll" tabIndex={0} role="region" aria-labelledby="map">
            <table className="map">
              <thead>
                <tr><th scope="col">Role</th>{a.map.skills.map((s) => <th key={s} scope="col"><Link href={href("/skills", keep, { skill: s })}>{s}</Link></th>)}</tr>
              </thead>
              <tbody>
                {a.map.rows.map((r) => (
                  <tr key={r.role}>
                    <th scope="row"><Link href={href("/roles", keep, { role: r.role })}>{r.role}</Link>{!field && <span>{r.field}</span>}<span>{number(r.companies)} companies</span></th>
                    {r.cells.map((c, i) => {
                      const step = c.companies > 1 ? STEPS.filter((s) => c.share >= s).length : 0;
                      return (
                        <td key={a.map.skills[i]} data-step={step} title={`${c.companies} of ${r.listing} companies that list skills for ${r.role} ask for ${a.map.skills[i]}`}>
                          <span className={step ? undefined : "sr"}>{percent(c.share)}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </Shell>
  );
}
