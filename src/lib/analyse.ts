import { companyKey, type Job, type Report, type SourceId } from "./collect.ts";
import { cityOf, groupOf, GROUPS, roleOf, skillKind, skillOf, type Field, type SkillKind } from "./taxonomy.ts";

// Everything counts companies, not adverts: one employer posting the same job 35 times is one vote.

// Change in share of companies against the previous report (0.01 is one percentage point).
// "clear" means it is larger than the wobble expected from the number of companies, so it is worth acting on.
export type Change = { by: number; clear: boolean } | null;
export type Share = { name: string; companies: number; share: number };
export type Example = Pick<Job, "title" | "company" | "portal" | "url" | "days">;
export type RoleStat = Share & {
  field: Field;
  change: Change;
  pay: [number, number] | null; // median low and high, rupees a year
  listing: number; // companies that list skills for this role: what its skill shares are out of
  skills: Share[];
  workplace: Share[];
  cities: Share[];
  examples: Example[];
};
export type SkillStat = Share & { kind: SkillKind; change: Change; roles: Share[]; examples: Example[] };
// Which skills serve which roles: one cell is the share of a role's companies that ask for the skill.
export type SkillMap = { skills: string[]; rows: { role: string; field: Field; companies: number; listing: number; cells: Omit<Share, "name">[] }[] };
export type Filter = { field?: string; portal?: string }; // field may also be a group: "Tech" or "Non-tech"
export type Analysis = {
  listings: number;
  companies: number;
  groups: (Share & { fields: Share[] })[];
  portals: { name: string; listings: number }[];
  roles: RoleStat[];
  skills: SkillStat[];
  map: SkillMap;
  comparedWith: string | null;
};

// Below this, one or two employers can move a rank, so no change figure is shown.
const ENOUGH_FOR_CHANGE = 10;

type Row = { job: Job; company: string; role: string; field: Field; skills: string[] };

const rowsOf = (jobs: Job[]): Row[] =>
  jobs.map((job) => ({ job, company: companyKey(job.company), ...roleOf(job.title), skills: [...new Set(job.skills.map(skillOf).filter((s) => s !== null))] }));

function tally(rows: Row[], keys: (row: Row) => string[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const row of rows) for (const key of keys(row)) out.set(key, (out.get(key) ?? new Set()).add(row.company));
  return out;
}

// Some portals list no skills. Counting those companies would make every skill look rarer than it is.
const withSkills = (rows: Row[]) => rows.filter((r) => r.skills.length);
const countCompanies = (rows: Row[]) => new Set(rows.map((r) => r.company)).size;

const shares = (counts: Map<string, Set<string>>, of: number): Share[] =>
  [...counts].map(([name, c]) => ({ name, companies: c.size, share: c.size / of })).sort((a, b) => b.companies - a.companies || a.name.localeCompare(b.name));

// Each company's newest listing (a Map keeps the last one, so oldest goes in first).
// Titles that plainly name the role or skill come before looser matches, then newest first.
const examplesOf = (rows: Row[], name: string): Example[] =>
  [...new Map(rows.toSorted((a, b) => (b.job.days ?? 99) - (a.job.days ?? 99)).map((r) => [r.company, r.job])).values()]
    .sort((a, b) => +b.title.toLowerCase().includes(name.toLowerCase()) - +a.title.toLowerCase().includes(name.toLowerCase()) || (a.days ?? 99) - (b.days ?? 99))
    .slice(0, 3)
    .map(({ title, company, portal, url, days }) => ({ title, company, portal, url, days }));

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

export function analyse(report: Report, previous: Report | null, filter: Filter = {}): Analysis {
  const all = rowsOf(report.jobs).filter((r) => !filter.portal || r.job.portal === filter.portal);
  const inField = (r: Row) => !filter.field || r.field === filter.field || groupOf(r.field) === filter.field;
  const rows = all.filter(inField);
  const total = countCompanies(rows);

  // Compare like with like: only sources that worked in both weeks.
  const worked = (r: Report | null) => new Set<SourceId>(r?.sources.filter((s) => s.ok).map((s) => s.id));
  const before = worked(previous);
  const common = new Set([...worked(report)].filter((id) => before.has(id)));
  const now = rows.filter((r) => common.has(r.job.source));
  const then = rowsOf(previous?.jobs ?? []).filter((r) => common.has(r.job.source) && inField(r) && (!filter.portal || r.job.portal === filter.portal));
  const comparable = now.length > 0 && then.length > 0;
  const changes = (keys: (r: Row) => string[], base = (rows: Row[]) => rows) => {
    const a = tally(now, keys), b = tally(then, keys), na = countCompanies(base(now)), nb = countCompanies(base(then));
    return (name: string): Change => {
      const x = a.get(name)?.size ?? 0, y = b.get(name)?.size ?? 0;
      if (!comparable || Math.max(x, y) < ENOUGH_FOR_CHANGE) return null;
      const by = x / na - y / nb;
      const p = (x + y) / (na + nb);
      const wobble = Math.sqrt(p * (1 - p) * (1 / na + 1 / nb)); // standard error of a difference between two shares
      return { by, clear: Math.abs(by) >= Math.max(0.005, wobble) };
    };
  };

  const byRole = Map.groupBy(rows, (r) => r.role);
  const roleChange = changes((r) => [r.role]);
  const roles = shares(tally(rows, (r) => [r.role]), total).map((s): RoleStat => {
    const mine = byRole.get(s.name)!;
    const listing = countCompanies(withSkills(mine));
    const asked = shares(tally(mine, (r) => r.skills), listing || 1);
    const onePerCompany = [...new Map(mine.filter((r) => r.job.pay).map((r) => [r.company, r.job.pay!])).values()];
    return {
      ...s,
      field: mine[0].field,
      change: roleChange(s.name),
      pay: onePerCompany.length >= 3 ? [median(onePerCompany.map((p) => p[0])), median(onePerCompany.map((p) => p[1]))] : null,
      listing,
      // One employer's wish is not something to teach, unless the role is so rare that it is all there is.
      skills: asked.filter((k) => skillKind(k.name) === "job" && (k.companies > 1 || listing < 4)).slice(0, 10),
      workplace: asked.filter((k) => skillKind(k.name) === "workplace").slice(0, 4),
      cities: shares(tally(mine, (r) => r.job.cities.map(cityOf)), s.companies).slice(0, 5),
      examples: examplesOf(mine, s.name),
    };
  });

  const skillChange = changes((r) => r.skills, withSkills);
  const rolesBySkill = new Map<string, Row[]>();
  for (const row of rows) for (const s of row.skills) rolesBySkill.set(s, [...(rolesBySkill.get(s) ?? []), row]);
  const skills = shares(tally(rows, (r) => r.skills), countCompanies(withSkills(rows)) || 1).map((s): SkillStat => ({
    ...s,
    kind: skillKind(s.name),
    change: skillChange(s.name),
    roles: shares(tally(rolesBySkill.get(s.name)!, (r) => [r.role]), s.companies).slice(0, 8),
    examples: examplesOf(rolesBySkill.get(s.name)!, s.name),
  }));

  const everyone = countCompanies(all);
  const groups = GROUPS.flatMap((name) => {
    const mine = all.filter((r) => groupOf(r.field) === name);
    const companies = countCompanies(mine);
    const fields = shares(tally(mine, (r) => [r.field]), everyone).sort((a, b) => +(a.name === "Other") - +(b.name === "Other"));
    return companies ? [{ name, companies, share: companies / everyone, fields }] : [];
  });

  // One field or group: its top roles. Everything: the leading role of each field, or sales would fill every row.
  const solid = roles.filter((r) => r.companies >= 5);
  const mapRoles = filter.field ? solid.slice(0, 8) : groups.flatMap((g) => g.fields).flatMap((f) => solid.find((r) => r.field === f.name && f.name !== "Other") ?? []);
  const asked = mapRoles.map((r) => new Map(shares(tally(byRole.get(r.name)!, (x) => x.skills), r.listing || 1).map((s) => [s.name, s])));
  const reach = (name: string) => asked.reduce((sum, m) => { const c = m.get(name); return c && c.companies > 1 ? sum + +(c.share >= 0.1) + c.share / 100 : sum; }, 0);
  const mapSkills = [...new Set(asked.flatMap((m) => [...m.keys()]))].filter((n) => skillKind(n) === "job").sort((a, b) => reach(b) - reach(a)).slice(0, 10);

  return {
    map: { skills: mapSkills, rows: mapRoles.map((r, i) => ({ role: r.name, field: r.field, companies: r.companies, listing: r.listing, cells: mapSkills.map((s) => ({ share: asked[i].get(s)?.share ?? 0, companies: asked[i].get(s)?.companies ?? 0 })) })) },
    listings: rows.length,
    companies: total,
    groups,
    portals: [...Map.groupBy(report.jobs, (j) => j.portal)].map(([name, jobs]) => ({ name, listings: jobs.length })).sort((a, b) => b.listings - a.listings),
    roles,
    skills,
    comparedWith: comparable ? previous!.date : null,
  };
}

export const rising = <T extends { change: Change }>(stats: T[], n: number) =>
  stats.filter((s): s is T & { change: NonNullable<Change> } => Boolean(s.change?.clear && s.change.by > 0)).sort((a, b) => b.change.by - a.change.by).slice(0, n);
