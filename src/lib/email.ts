import nodemailer from "nodemailer";
import { rising, type Analysis, type RoleStat } from "./analyse.ts";
import type { SourceResult } from "./collect.ts";
import { and, day, number, pay, percent, points, SOURCE_NAME } from "./format.ts";

// Titles come from job portals, so nothing reaches the HTML unescaped.
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const INK = "#16242c", SOFT = "#51626c", LINE = "#dfe6ea", BLUE = "#0b6fa4";
const cell = `padding:10px 0;border-bottom:1px solid ${LINE};vertical-align:top;`;
const h2 = (text: string) => `<h2 style="margin:40px 0 4px;padding-top:16px;border-top:3px solid ${INK};font-size:21px;line-height:27px;color:${INK}">${text}</h2>`;
const h3 = (text: string) => `<h3 style="margin:24px 0 2px;font-size:16px;line-height:22px;color:${INK}">${text}</h3>`;
const small = (text: string) => `<p style="margin:0 0 8px;font-size:13px;line-height:19px;color:${SOFT}">${text}</p>`;
const table = (rows: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px;line-height:22px;color:${INK}">${rows}</table>`;

// "a" is the whole market; "groups" are tech and non-tech, each ranked on its own.
export function reportEmail(a: Analysis, groups: { name: string; analysis: Analysis }[], date: string, sources: SourceResult[], site: string): { subject: string; html: string; text: string } {
  const teach = (r: RoleStat) => r.skills.slice(0, 6).map((s) => s.name).join(", ");
  const broken = sources.filter((s) => !s.ok && s.note !== "not connected");
  const read = and(sources.filter((s) => s.ok).map((s) => SOURCE_NAME[s.id]));
  const unconnected = sources.filter((s) => s.note === "not connected").map((s) => `${SOURCE_NAME[s.id]} are not connected yet, so this is not the whole market.`).join(" ");
  const sections = groups.filter((g) => g.analysis.roles.length).map(({ name, analysis: g }) => {
    const job = g.skills.filter((s) => s.kind === "job");
    return { name, g, roles: g.roles.slice(0, 10), skills: job.slice(0, 10), up: [...rising(g.roles, 3), ...rising(job, 3)].sort((x, y) => y.change.by - x.change.by) };
  });
  const leaders = and(sections.map((s) => `${s.roles[0].name} in ${s.name.toLowerCase()}`));

  const roleRow = (r: RoleStat, group: string) => `<tr>
    <td style="${cell}padding-right:16px"><a href="${esc(`${site}/roles?${new URLSearchParams({ week: date, field: group, role: r.name })}`)}" style="color:${BLUE};font-weight:600;text-decoration:none">${esc(r.name)}</a>
      <div style="font-size:13px;line-height:19px;color:${SOFT}">${esc(teach(r)) || "No skills listed"}</div></td>
    <td align="right" style="${cell}white-space:nowrap"><strong>${number(r.companies)}</strong>${r.change?.clear ? ` <span style="font-size:13px;color:${SOFT}">${points(r.change.by)}</span>` : ""}
      <div style="font-size:13px;line-height:19px;color:${SOFT}">${pay(r.pay) ?? "Pay not listed"}</div></td></tr>`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#ffffff;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr><td align="left">
<h1 style="margin:0 0 8px;font-size:24px;line-height:30px">Fresher job market, ${day(date, true)}</h1>
<p style="margin:0;font-size:15px;line-height:23px">${number(a.companies)} companies are hiring freshers for ${number(a.listings)} openings on ${esc(read)}. ${esc(unconnected)}</p>
<p style="margin:10px 0 0;font-size:15px;line-height:23px">The most hired roles are <strong>${esc(leaders)}</strong>.</p>
${broken.length ? `<p style="margin:16px 0 0;padding:12px;background:#fdf3d9;font-size:14px;line-height:20px">${esc(broken.map((s) => `${SOURCE_NAME[s.id]} could not be read this week (${s.note}).`).join(" "))} This report leaves it out.</p>` : ""}
${sections.map(({ name, g, roles, skills, up }) => `
${h2(esc(name))}${small(`${number(g.companies)} companies, ${number(g.listings)} openings`)}
${up.length ? `${h3("Rising")}${small(`Gain in share of ${name.toLowerCase()} companies since ${day(g.comparedWith!)}, in percentage points`)}${table(up.map((s) => `<tr><td style="${cell}">${esc(s.name)}</td><td align="right" style="${cell}"><strong>${points(s.change.by)}</strong></td></tr>`).join(""))}` : ""}
${h3(`Top ${name.toLowerCase()} roles`)}${small("Companies hiring, typical pay, and the skills they ask for most")}
${table(roles.map((r) => roleRow(r, name)).join(""))}
${h3(`Top ${name.toLowerCase()} skills`)}${small(`Share of ${name.toLowerCase()} companies that list skills`)}
${table(skills.map((s) => `<tr><td style="${cell}">${esc(s.name)}</td><td align="right" style="${cell}">${percent(s.share)}</td></tr>`).join(""))}`).join("")}
<p style="margin:28px 0"><a href="${esc(`${site}/?week=${date}`)}" style="display:inline-block;padding:11px 18px;background:${BLUE};color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;border-radius:6px">Open the full report</a></p>
${small(`Tech means software and IT, data and AI, and core engineering; everything else is non-tech. Each company counts once per role or skill, however many openings it posts.${a.comparedWith ? "" : " Changes appear from the second weekly report."}`)}
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    `Fresher job market, ${day(date, true)}`,
    `${number(a.companies)} companies, ${number(a.listings)} openings on ${read}. ${unconnected}`,
    ...broken.map((s) => `Not read this week: ${SOURCE_NAME[s.id]} (${s.note})`),
    ...sections.flatMap(({ name, roles, skills }) => [
      "",
      `TOP ${name.toUpperCase()} ROLES`,
      ...roles.map((r, i) => `${i + 1}. ${r.name}: ${number(r.companies)} companies, ${pay(r.pay) ?? "pay not listed"}. Skills: ${teach(r) || "not listed"}`),
      "",
      `TOP ${name.toUpperCase()} SKILLS`,
      ...skills.map((s, i) => `${i + 1}. ${s.name}: ${percent(s.share)}`),
    ]),
    "",
    `${site}/?week=${date}`,
  ].join("\n");

  return { subject: `Fresher jobs, ${day(date)}: top tech and non-tech roles and skills`, html, text };
}

export async function sendMail(mail: { subject: string; html?: string; text: string }): Promise<void> {
  const { SMTP_URL, REPORT_TO, REPORT_FROM } = process.env;
  if (!SMTP_URL || !REPORT_TO) throw new Error("Email is not set up. Add SMTP_URL and REPORT_TO.");
  await nodemailer.createTransport(SMTP_URL).sendMail({ from: REPORT_FROM || decodeURIComponent(new URL(SMTP_URL).username), to: REPORT_TO, ...mail });
}
