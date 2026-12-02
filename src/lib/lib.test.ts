import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { analyse, rising } from "./analyse.ts";
import { collect, companyKey, fromJSearch, isFresher, parseInternshala, type Job, type Report } from "./collect.ts";
import { reportEmail } from "./email.ts";
import { coverage } from "./format.ts";
import { previousDate } from "./store.ts";
import { roleOf, skillKind, skillOf, textSkills } from "./taxonomy.ts";

const job = (company: string, title: string, skills: string[] = [], more: Partial<Job> = {}): Job => ({ title, company, cities: [], skills, pay: null, portal: "Internshala", source: "internshala", url: "https://x.test/", days: 1, ...more });
const report = (date: string, jobs: Job[], jsearchOk = false): Report => ({
  date,
  createdAt: `${date}T12:00:00Z`,
  sources: [{ id: "internshala", ok: true, jobs: jobs.length, note: "" }, { id: "jsearch", ok: jsearchOk, jobs: 0, note: "" }],
  jobs,
});
const many = (n: number, title: string, skills: string[] = [], more: Partial<Job> = {}, tag = title) => Array.from({ length: n }, (_, i) => job(`${tag} Co ${i}`, title, skills, more));

test("reads real Internshala cards and leaves internships out", () => {
  const { ids, jobs, total, last } = parseInternshala(readFileSync(new URL("./internshala.fixture.html", import.meta.url), "utf8"));
  assert.equal(ids.length, 3);
  assert.equal(total, 3363);
  assert.equal(last, false);
  assert.equal(jobs.length, 2);
  assert.deepEqual({ ...jobs[0], skills: jobs[0].skills.length }, {
    title: "Junior Marketing Executive", company: "Echo Booom", cities: ["Pune"], skills: 7, pay: [300000, 500000], portal: "Internshala", source: "internshala",
    url: "https://internshala.com/job/detail/fresher-junior-marketing-executive-job-in-pune-at-echo-booom1795525373", days: 7,
  });
});

test("groups titles that contain misleading words", () => {
  const cases: [string, string][] = [
    ["Data Analyst (Punjabi Speaker)", "Data analyst"], ["JavaScript Development", "Software developer"], ["Taxi Dispatch Executive", "Supply chain / logistics executive"],
    ["Community Manager", "Social media executive"], ["AI Customer Success", "Customer success associate"], ["Sales And Marketing Executive", "Sales executive"],
    ["Junior Full Stack App Developer (Flutter)", "Mobile app developer"], ["Academic Councellor", "Career / academic counsellor"], ["Promt Engineer", "AI / ML engineer"],
  ];
  for (const [title, role] of cases) assert.equal(roleOf(title).role, role, title);
  assert.deepEqual(roleOf("Wedding Planner (Delhi)"), { role: "Wedding planner", field: "Other" });
});

test("groups skills and separates job skills from workplace skills", () => {
  assert.equal(skillOf("MS-Excel"), skillOf("Advanced Excel"));
  assert.equal(skillOf("Kannada Proficiency (Spoken)"), "Kannada (spoken)");
  assert.equal(skillOf("Lead Generation"), "Lead generation");
  assert.equal(skillOf("Power BI"), "Power BI");
  assert.equal(skillKind("Natural language processing"), "job");
  assert.equal(skillKind("Patient Care"), "job");
  assert.equal(skillKind("English (spoken)"), "workplace");
  assert.deepEqual(textSkills("Must know MS Excel, Python and SQL. Works with the sales team.", ["Python", "Sales"]).sort(), ["Excel", "Python", "SQL"]);
});

test("keeps only fresher jobs from JSearch and maps them without the undocumented fields", () => {
  const raw = { job_id: "1", job_title: "Data Analyst", employer_name: "Acme Pvt Ltd", job_publisher: "Naukri.com", job_apply_link: "https://naukri.test/1", job_city: "Pune", job_min_salary: 25000, job_max_salary: 30000, job_salary_period: "MONTH", job_highlights: { Qualifications: ["0-1 years of experience", "Good Excel and SQL"] } };
  assert.equal(isFresher(raw), true);
  assert.equal(isFresher({ ...raw, job_title: "Senior Data Analyst" }), false);
  assert.equal(isFresher({ ...raw, job_title: "Lead Generation Executive" }), true);
  assert.equal(isFresher({ ...raw, job_highlights: { Qualifications: ["3+ years of experience"] } }), false);
  assert.equal(isFresher({ ...raw, required_experience_years: 4 }), false);
  // Real LinkedIn results: nothing in these invites a fresher.
  assert.equal(isFresher({ ...raw, job_title: "RM & AGM/DGM \u2013 Residential Sales", job_highlights: null }), false);
  assert.equal(isFresher({ ...raw, job_title: "Dance Instructor", job_highlights: null }), false);
  assert.equal(isFresher({ ...raw, job_title: "Customer Support- Internship (Fresher)" }), false);
  assert.equal(isFresher({ ...raw, job_title: "IT Trainee, Industrial Solutions", job_highlights: null, job_description: "Over 65+ years of heritage" }), true);
  const mapped = fromJSearch(raw, []);
  assert.deepEqual([mapped.portal, mapped.pay, mapped.skills.sort(), mapped.source], ["Naukri", [300000, 360000], ["Excel", "SQL"], "jsearch"]);
});

test("a blocked portal is left out and named; if every portal fails the run stops", async (t) => {
  process.env.JSEARCH_API_KEY = "test";
  t.after(() => delete process.env.JSEARCH_API_KEY);
  const asked: URL[] = [];
  const listing = { job_id: "1", job_title: "Data Analyst", employer_name: "Acme", job_publisher: "LinkedIn", job_apply_link: "https://linkedin.test/1", job_description: "Freshers welcome. Excel in your career! Needs SQL and MS Excel. Contact HR." };
  const jobs = [{ ...listing, job_id: "0", job_publisher: "Internshala", job_title: "Data Analyst at Acme" }, listing, { ...listing, job_id: "2", job_publisher: "Naukri.com" }, { ...listing, job_id: "3", job_title: "Accountant", job_apply_link: "javascript:alert(1)" }];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.includes("internshala")) return new Response("blocked", { status: 403 });
    asked.push(new URL(url));
    return Response.json({ status: "OK", data: { jobs, cursor: null } });
  });
  const r = await collect();
  assert.deepEqual(r.sources, [{ id: "internshala", ok: false, jobs: 0, note: "HTTP 403" }, { id: "jsearch", ok: true, jobs: 2, note: "" }]);
  // The same advert on LinkedIn and Naukri is one listing, and an unsafe link is dropped.
  assert.deepEqual(r.jobs.map((j) => [j.portal, j.title, j.skills]), [["Internshala", "Data Analyst at Acme", ["Excel", "SQL"]], ["LinkedIn", "Data Analyst", ["Excel", "SQL"]]]);
  assert.equal(asked.length, 24); // the free plan's allowance depends on this
  assert.equal(new Set(asked.map((u) => u.searchParams.get("query"))).size, 24);
  assert.equal(asked[0].searchParams.get("country"), "in");

  t.mock.method(globalThis, "fetch", async () => new Response("no", { status: 403 }));
  await assert.rejects(collect(), /No listings collected.*internshala: HTTP 403.*jsearch/);
});

test("a company counts once however many openings it posts", () => {
  const spam = Array.from({ length: 35 }, (_, i) => job("Shaip Pvt. Ltd.", `Data Analyst (language ${i})`, ["Excel"]));
  const a = analyse(report("2026-12-04", [...spam, job("Shaip", "Data Analyst", ["SQL"]), job("Other", "Accountant", ["Tally"])]), null);
  assert.equal(companyKey("Shaip Pvt. Ltd."), companyKey("SHAIP"));
  assert.equal(a.listings, 37);
  assert.equal(a.companies, 2);
  assert.deepEqual(a.roles.map((r) => [r.name, r.companies]), [["Accountant", 1], ["Data analyst", 1]]);
});

test("change compares share, only across sources present in both weeks, and never on thin numbers", () => {
  const before = report("2026-11-27", [...many(20, "Accountant"), ...many(80, "Telecaller"), ...many(2, "Web Developer")]);
  const now = report("2026-12-04", [...many(40, "Accountant"), ...many(160, "Telecaller"), ...many(9, "Web Developer"), ...many(50, "Accountant", [], { source: "jsearch", portal: "LinkedIn" }, "LinkedIn")], true);
  const a = analyse(now, before);
  const of = (name: string) => a.roles.find((r) => r.name === name)!;
  assert.equal(of("Accountant").companies, 90);
  // LinkedIn was only added this week: without it, accountants fell from 20/102 to 40/209.
  assert.deepEqual(of("Accountant").change, { by: 40 / 209 - 20 / 102, clear: false });
  assert.equal(of("Web developer").change, null);
  assert.equal(a.comparedWith, "2026-11-27");
  assert.equal(analyse(now, null).roles[0].change, null);
  assert.deepEqual(rising(analyse(now, null).roles, 5), []);
});

test("rising means more than week-to-week wobble", () => {
  const week = (date: string, editors: number, rest: number) => report(date, [...many(editors, "Video Editor"), ...many(rest, "Telecaller")]);
  // 12 to 14 of about 50 companies is noise; 50 to 100 of 1,500 is not.
  assert.deepEqual(rising(analyse(week("2026-12-04", 14, 37), week("2026-11-27", 12, 38)).roles, 5), []);
  assert.deepEqual(rising(analyse(week("2026-12-04", 100, 1400), week("2026-11-27", 50, 1450)).roles, 5).map((r) => r.name), ["Video editor"]);
});

test("example openings show each company's newest listing, clearest titles first", () => {
  const a = analyse(report("2026-12-04", [job("A", "Data Analyst", [], { days: 0 }), job("A", "Data Analyst", [], { days: 21 }), job("B", "Data Analyst", [], { days: 3 }), job("C", "Power BI Trainee", [], { days: 0 })]), null);
  assert.deepEqual(a.roles[0].examples.map((e) => [e.company, e.days]), [["A", 0], ["B", 3], ["C", 0]]);
});

test("the report names the portals it has, and the big ones it lacks", () => {
  const p = (...names: string[]) => coverage(names.map((name) => ({ name })));
  assert.deepEqual(p("Internshala"), { on: "Internshala", gap: "LinkedIn and Naukri are not included, so this is not the whole market." });
  assert.deepEqual(p("Internshala", "LinkedIn", "Shine", "Jooble", "Apna"), { on: "Internshala, LinkedIn, Shine and 2 other portals", gap: "Naukri is not included, so this is not the whole market." });
  assert.equal(p("LinkedIn", "Naukri").gap, "");
});

test("everyday words are not skills", () => {
  assert.deepEqual(textSkills("You will excel here, react quickly, contact HR, run the recruitment process.", []), []);
  assert.deepEqual(textSkills("Know Excel, React and Node.", []).sort(), ["Excel", "Node.js", "React"]);
});

test("skill share ignores companies whose portal lists no skills", () => {
  const a = analyse(report("2026-12-04", [...many(5, "Accountant", ["Tally"]), ...many(5, "Accountant", [], {}, "Silent")]), null);
  assert.equal(a.roles[0].skills[0].share, 1);
});

test("filters by field and portal", () => {
  const a = analyse(report("2026-12-04", [job("A", "Accountant"), job("B", "Web Developer"), job("C", "Web Developer", [], { portal: "Naukri" })]), null, { field: "Software and IT", portal: "Naukri" });
  assert.deepEqual([a.companies, a.groups.length, a.portals.length], [1, 1, 2]);
});

test("the comparison week is at least five days older", () => {
  assert.equal(previousDate(["2026-12-04", "2026-12-02", "2026-11-27"], "2026-12-04"), "2026-11-27");
  assert.equal(previousDate(["2026-12-04", "2026-12-02"], "2026-12-04"), null);
});

test("the email escapes portal text", () => {
  const r = report("2026-12-04", many(3, '<img src=x onerror=alert(1)> Planner', ['<script>alert(1)</script>']));
  const { html } = reportEmail(analyse(r, null), [{ name: "Non-tech", analysis: analyse(r, null, { field: "Non-tech" }) }], r.date, r.sources, "https://site.test");
  assert.ok(/planner/i.test(html)); // the role itself is still shown
  assert.ok(!html.includes("<img") && !html.includes("<script"));
});

test("tech and non-tech are ranked apart, in the report and in the email", () => {
  const r = report("2026-12-04", [...many(30, "Telecaller", ["Cold Calling", "Excel"]), ...many(3, "Web Developer", ["HTML", "Excel"]), ...many(2, "Mechanical Engineer", ["SolidWorks"])]);
  const all = analyse(r, null);
  assert.deepEqual(all.groups.map((g) => [g.name, g.companies, g.fields.map((f) => f.name)]), [["Tech", 5, ["Software and IT", "Core engineering"]], ["Non-tech", 30, ["Sales"]]]);
  const groups = all.groups.map((g) => ({ name: g.name, analysis: analyse(r, null, { field: g.name }) }));
  assert.deepEqual(groups.map((g) => g.analysis.roles.map((x) => x.name)), [["Web developer", "Mechanical / design engineer"], ["Telecaller"]]);
  assert.equal(groups[0].analysis.skills.find((s) => s.name === "Excel")!.share, 3 / 5); // out of tech companies only
  const { text } = reportEmail(all, groups, r.date, r.sources, "https://site.test");
  const [tech, nontech] = [text.slice(text.indexOf("TOP TECH ROLES"), text.indexOf("TOP NON-TECH ROLES")), text.slice(text.indexOf("TOP NON-TECH ROLES"))];
  assert.ok(tech.includes("Web developer") && tech.includes("HTML") && !tech.includes("Telecaller"));
  assert.ok(nontech.includes("Telecaller") && nontech.includes("Cold calling") && !nontech.includes("HTML"));
});
