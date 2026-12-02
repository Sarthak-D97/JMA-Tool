---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/roles/page.tsx","src/app/skills/page.tsx"]
---

# Fresher Index dashboard (overview, roles, skills)

Scope: the whole product surface. Visitor mode: Operate.
Audience and job: a course-planning team, once a week at an office desk in daylight, deciding which course to build and what it should teach. They also check a single figure on a phone before a meeting.
Constraints: user asked for a "normal UI" and picked Stripe Dashboard as the neighbour. Convention is the commitment. No image generation on this machine, so the build is code-led. Direction was pinned by the user, so no concept roll was run; mode-operate rules apply.
Data truth: the first report has no change figures; LinkedIn and Naukri are absent until a key is added.

## Direction contract

THESIS: Demand read as roles and the skills they share. Refuses the KPI-card row and the chart wall; the page opens on two ranked tables and a map of which skills cover which roles.

OWN-WORLD: White working ground. Petrol-ink top bar (#0b2b3a) owns the shell; a cool tinted rail (#f4f8fa) lists fields with counts. One cerulean (#0b6fa4) does all data and action work, light to dark. Marigold (#f4b740) marks only the current tab and the selected row. Hanken Grotesk throughout, tabular figures in columns. Hairlines, not cards. 6px corners on controls only.

STORY: The visitor sees what is hired most, narrows to their field, opens a role, reads its skill set and pay, and leaves able to name a course and its syllabus with a company count behind each skill.

FIRST VIEWPORT: Top bar with name, three tabs, week picker. Left rail: 13 fields, each a filter with company count and bar. Main: one plain sentence with the week's totals, then ranked tables side by side, roles (with pay) and skills: one pair for tech, then one for non-tech. The primary action is a row: every role or skill opens its detail.

FORM: Category standard played straight (analytics dashboard: top bar, facet rail, ranked tables, master and detail). Signature move: the skill map, a role by skill grid shaded by share of companies asking, so one skill that serves six roles is visible as a column. Seed: none, user-pinned.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
