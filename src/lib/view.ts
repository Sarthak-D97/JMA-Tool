import { cacheLife, cacheTag } from "next/cache";
import { analyse } from "./analyse.ts";
import { listDates, loadReport, previousDate } from "./store.ts";
import { FIELDS, GROUPS } from "./taxonomy.ts";

export type Params = Partial<Record<"week" | "field" | "portal" | "role" | "skill" | "kind" | "sort", string>>;
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function dates() {
  "use cache";
  cacheLife("hours");
  cacheTag("reports");
  return listDates();
}

async function week(date: string, before: string | null, field?: string, portal?: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("reports");
  const report = await loadReport(date);
  if (!report) return null;
  return { analysis: analyse(report, before ? await loadReport(before) : null, { field, portal }), sources: report.sources };
}

// Turns the address bar into checked filters plus the numbers for them. Null means no report exists yet.
export async function readView(searchParams: SearchParams) {
  const raw = await searchParams;
  const params: Params = Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === "string" && e[1] !== ""));
  const weeks = await dates();
  if (!weeks.length) return null;

  const date = weeks.find((w) => w === params.week) ?? weeks[0];
  const before = previousDate(weeks, date);
  const base = await week(date, before);
  if (!base) return null;
  const single = FIELDS.find((f) => f === params.field);
  const field = single ?? GROUPS.find((g) => g === params.field);
  const portal = base.analysis.portals.find((p) => p.name === params.portal)?.name;
  const shown = field || portal ? await week(date, before, field, portal) : base;
  return { params: { ...params, week: date === weeks[0] ? undefined : date, field, portal }, weeks, date, before, field, mixed: !single, portal, ...base, analysis: shown!.analysis };
}
export type View = NonNullable<Awaited<ReturnType<typeof readView>>>;

// Tech and non-tech, each ranked on its own.
export const byGroup = (view: View) =>
  Promise.all(view.analysis.groups.map(async ({ name }) => ({ name, analysis: (await week(view.date, view.before, name, view.portal))!.analysis })));

export function href(path: string, params: Params, change: Params = {}): string {
  const query = new URLSearchParams(Object.entries({ ...params, ...change }).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return query ? `${path}?${query}` : path;
}
