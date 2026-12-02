import { skillKind, skillOf, textSkills } from "./taxonomy.ts";

// Titles and skills are stored as the portal wrote them and grouped when read,
// so a better grouping rule applies to every past week and weeks stay comparable.
export type Job = {
  title: string;
  company: string;
  cities: string[];
  skills: string[];
  pay: [number, number] | null; // rupees a year
  portal: string;
  source: SourceId;
  url: string;
  days: number | null; // age of the listing when collected
};
export type SourceId = "internshala" | "jsearch";
export type SourceResult = { id: SourceId; ok: boolean; jobs: number; note: string };
export type Report = { date: string; createdAt: string; sources: SourceResult[]; jobs: Job[] };

const UA = "Mozilla/5.0 (compatible; FresherIndex/1.0; weekly job trend report)";
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string, headers: Record<string, string> = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, ...headers }, cache: "no-store", signal: AbortSignal.timeout(25_000) });
      if (res.ok) return res;
      // 4xx other than "slow down" will not change on a second try
      if (attempt === 2 || (res.status < 500 && res.status !== 429)) throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      if (attempt === 2 || (e instanceof Error && /^HTTP 4(?!29)/.test(e.message))) throw e;
    }
    await pause(3000);
  }
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const clean = (html = "") =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? m)
    .replace(/\s+/g, " ")
    .trim();

function daysAgo(text: string): number | null {
  const m = text.match(/(\d+) (day|week|month)/i);
  if (m) return +m[1] * { day: 1, week: 7, month: 30 }[m[2].toLowerCase() as "day" | "week" | "month"];
  return /today|just now|hour/i.test(text) ? 0 : null;
}

// "Lead generation executive" is a junior title.
const SENIOR = /\b(senior|sr|lead(?! gen)|head|principal|director|[ad]?gm|a?vp|staff|manager i+)\b/i;
const FRESHER = /fresher|entry[- ]level|trainee|apprentice|fresh graduate|recent graduate|campus|no (prior |previous )?(work )?experience|\b0\s*(-|\u2013|to)\s*[12]\s*(yrs?|years?)/i;

export function parseInternshala(html: string): { ids: string[]; jobs: Job[]; total: number; last: boolean } {
  const cards = html.split('id="individual_internship_').slice(1);
  const jobs = cards.flatMap((card): Job[] => {
    // The fresher pages also carry internships and reposted jobs with no experience label.
    if (!card.includes('employment_type="job"') || !card.includes("No experience required")) return [];
    const link = card.match(/href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const company = clean(card.match(/class="company-name">([\s\S]*?)<\/p>/)?.[1]);
    if (!link || !company || SENIOR.test(clean(link[2]))) return [];
    const pay = card.match(/class="desktop">([\s\S]*?)<\/span>/)?.[1].match(/\d[\d,]*/g)?.map((n) => +n.replace(/,/g, "")) ?? [];
    return [{
      title: clean(link[2]),
      company,
      cities: clean(card.match(/locations">([\s\S]*?)<\/p>/)?.[1]).split(",").map((c) => c.trim()).filter(Boolean),
      skills: [...card.matchAll(/class='job_skill'>([\s\S]*?)<\/div>/g)].map((m) => clean(m[1])),
      pay: pay[0] >= 10_000 ? [pay[0], pay[1] ?? pay[0]] : null,
      portal: "Internshala",
      source: "internshala",
      url: new URL(link[1], "https://internshala.com").href,
      days: daysAgo(clean(card.match(/class="status-(?:success|info|inactive)[^"]*">([\s\S]*?)<\/div>/)?.[1])),
    }];
  });
  return {
    ids: cards.map((card) => card.slice(0, card.indexOf('"'))),
    jobs,
    total: +(html.match(/page-heading">\s*([\d,]+)/)?.[1].replace(/,/g, "") ?? 0),
    last: /id="isLastPage" value="1"/.test(html) || cards.length === 0,
  };
}

async function internshala(): Promise<Job[]> {
  const seen = new Set<string>(); // every card, so a partial crawl can be told from a full one
  const found = new Map<string, Job>(); // by link: listings shift between pages while we read
  const stopAt = Date.now() + 230_000; // leave room inside the 300 s function limit to save and send
  let total = 0;
  for (let page = 1; page <= 150 && Date.now() < stopAt; page++) {
    const { ids, jobs, last, ...p } = parseInternshala(await (await get(`https://internshala.com/fresher-jobs/${page > 1 ? `page-${page}/` : ""}`)).text());
    total ||= p.total;
    for (const id of ids) seen.add(id);
    for (const job of jobs) found.set(job.url, job);
    if (last) break;
    await pause(300);
  }
  // A changed page layout or a half-finished crawl must not be published as a fall in demand.
  if (!found.size || seen.size < total * 0.8) throw new Error(`read ${seen.size} of ${total || "an unknown number of"} listings`);
  return [...found.values()];
}

// Searching by city, not by job field, lets the portals decide which roles are common.
// shortcut: 12 cities x 2 searches = 24 requests a run, sized for the free plan's 200 a month; add pages when on a paid plan.
// LinkedIn rarely writes "fresher" but does write "trainee". Naukri is not in Google's job index, so no search returns it.
const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Gurugram", "Noida", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Indore"];
const SEARCHES = CITIES.flatMap((city) => [`fresher jobs in ${city}`, `trainee jobs in ${city} via linkedin`]);

type JSearchJob = {
  job_id: string;
  job_title: string;
  employer_name: string | null;
  job_publisher: string;
  job_apply_link: string;
  job_description?: string | null;
  job_city?: string | null;
  job_is_remote?: boolean | null;
  job_posted_at_timestamp?: number | null;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_period?: string | null;
  job_highlights?: { Qualifications?: string[] } | null;
  // Returned by the live API but missing from its published spec, so never assumed.
  seniority_level?: string | null;
  required_experience_years?: number | null;
  required_technologies?: string[] | null;
  soft_skills?: string[] | null;
};

export function isFresher(j: JSearchJob): boolean {
  // Internships are left out everywhere, as they are on Internshala.
  if (SENIOR.test(j.job_title) || /\bintern(ship)?s?\b/i.test(j.job_title)) return false;
  if (j.required_experience_years != null) return j.required_experience_years <= 1;
  if (j.seniority_level && /mid|senior|lead|director|exec/i.test(j.seniority_level)) return false;
  const text = [j.job_title, ...(j.job_highlights?.Qualifications ?? []), j.job_description ?? ""].join("\n");
  // Google mixes in jobs that say nothing about experience, so the advert itself has to invite freshers.
  if (!FRESHER.test(text) && !/\bjunior\b/i.test(j.job_title)) return false;
  const years = [...text.matchAll(/(\d+)\s*\+?\s*(?:(?:-|–|to)\s*\d+)?\s*\+?\s*(?:years?|yrs?)[^.\n]{0,40}experience/gi)].map((m) => +m[1]);
  return !years.length || Math.min(...years) <= 1;
}

export function fromJSearch(j: JSearchJob, vocabulary: string[], now = Date.now()): Job {
  const perYear = { YEAR: 1, MONTH: 12 }[j.job_salary_period ?? ""];
  const low = j.job_min_salary ?? j.job_max_salary;
  const text = j.job_highlights?.Qualifications?.join("\n") || j.job_description || "";
  return {
    title: j.job_title.trim(),
    company: j.employer_name?.trim() || "Not named",
    cities: j.job_is_remote ? ["Remote"] : j.job_city ? [j.job_city] : [],
    skills: [...new Set([...(j.required_technologies ?? []), ...(j.soft_skills ?? []), ...textSkills(text, vocabulary)])],
    pay: perYear && low ? [low * perYear, (j.job_max_salary ?? low) * perYear] : null,
    portal: j.job_publisher.replace(/\.(com|in|co\.in)$/i, ""),
    source: "jsearch",
    url: j.job_apply_link,
    days: j.job_posted_at_timestamp ? Math.max(0, Math.floor((now / 1000 - j.job_posted_at_timestamp) / 86400)) : null,
  };
}

async function jsearch(key: string, vocabulary: string[]): Promise<Job[]> {
  const queries = [...SEARCHES];
  const found = new Map<string, JSearchJob>();
  let failed = 0;
  let reason = "";
  const lane = async () => {
    for (let query = queries.shift(); query; query = queries.shift()) {
      try {
        const params = new URLSearchParams({ query, country: "in", date_posted: "month" });
        const { data } = await (await get(`https://api.openwebninja.com/jsearch/search-v2?${params}`, { "x-api-key": key })).json();
        for (const job of data.jobs as JSearchJob[]) found.set(job.job_id, job);
      } catch (e) {
        failed++;
        reason = e instanceof Error ? e.message : String(e);
      }
    }
  };
  await Promise.all([lane(), lane(), lane(), lane()]);
  if (failed > SEARCHES.length / 4) throw new Error(`${failed} of ${SEARCHES.length} searches failed, last error: ${reason}`);
  return [...found.values()].filter(isFresher).map((j) => fromJSearch(j, vocabulary));
}

const attempt = async (id: SourceId, run: () => Promise<Job[]>): Promise<{ jobs: Job[]; result: SourceResult }> => {
  try {
    const jobs = await run();
    return { jobs, result: { id, ok: true, jobs: jobs.length, note: "" } };
  } catch (e) {
    return { jobs: [], result: { id, ok: false, jobs: 0, note: e instanceof Error ? e.message : String(e) } };
  }
};

export const companyKey = (name: string) =>
  name.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\b(pvt|private|ltd|limited|llp|inc|opc|india|co|company)\b/g, " ").replace(/\s+/g, " ").trim() || name.toLowerCase();

export async function collect(): Promise<Report> {
  const first = await attempt("internshala", internshala);
  // Skills that employers tagged this week are what we look for in portals that only give free text.
  const tagged = new Map<string, Set<string>>();
  for (const j of first.jobs) for (const s of j.skills.map(skillOf)) if (s && skillKind(s) === "job") tagged.set(s, (tagged.get(s) ?? new Set()).add(companyKey(j.company)));
  const vocabulary = [...tagged].filter(([, companies]) => companies.size >= 3).map(([s]) => s);

  const key = process.env.JSEARCH_API_KEY;
  const second = key ? await attempt("jsearch", () => jsearch(key, vocabulary)) : { jobs: [], result: { id: "jsearch" as const, ok: false, jobs: 0, note: "not connected" } };

  // The same advert on two portals is one listing; Internshala's copy is kept because it tags skills.
  const sameJob = (j: Job) => `${companyKey(j.company)}|${j.title.toLowerCase()}`;
  const seen = new Set(first.jobs.map(sameJob));
  const web = (j: Job) => /^https?:\/\//.test(j.url); // links are shown on the dashboard, so only web links get through
  // Google also lists Internshala's jobs. We already read all of those, under slightly different titles.
  const extra = second.jobs.filter((j) => web(j) && !(first.result.ok && j.portal === "Internshala") && !seen.has(sameJob(j)) && seen.add(sameJob(j)));
  const jobs = [...first.jobs.filter(web), ...extra];
  if (second.result.ok) second.result.jobs = extra.length;
  if (!jobs.length) throw new Error(`No listings collected. ${[first, second].map((s) => `${s.result.id}: ${s.result.note}`).join("; ")}`);

  const now = new Date();
  return {
    date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now),
    createdAt: now.toISOString(),
    sources: [first.result, second.result],
    jobs,
  };
}
