# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated: Next.js (App Router, TypeScript, plain CSS) because the user deploys on Vercel and wants Vercel Cron. Reports are JSON files in Vercel Blob; there is no database.

## Users

A company's course-planning team in India. They decide which courses to build and what each should teach. They open the dashboard once a week, after the Friday email, and share findings with managers.

## Product Purpose

Shows which job roles and skills employers in India want from freshers this week, taken from live listings on job portals. Success is a course decision that can point to real hiring demand: which role, which skills, how many companies, what pay.

## Positioning

Counts companies, not adverts. One company posting the same job 35 times counts once, so rankings show how widespread demand is.

## Operating Context

- Every Friday evening (India time) a scheduled run collects listings, builds the week's report, saves it, and emails it to a fixed address.
- The dashboard shows the latest report, compares it with the previous one, and opens any past week.

## Capabilities and Constraints

- Covers all job fields, with a filter per field and per portal.
- Roles and skills are shown in two categories, tech and non-tech, in the dashboard and the email (the user asked for this). Which fields count as tech was not specified; software and IT, data and AI, and core engineering were chosen.
- Internshala: every live fresher listing, read from its public listing pages. Works without an account. Internshala's robots.txt allows these pages; its terms restrict data mining.
- LinkedIn, Shine, Jooble and other portals: through JSearch (Google Jobs), with the user's own API key. Google decides which portals appear. Tested on 2 December 2026: Naukri is not in that index.
- JSearch is a sample by city and portal, not a full count. The free plan allows 200 requests a month; one run uses 24.
- "Change" compares share of companies with the previous report, using only sources present in both weeks. The first report has no change figures.

## Brand Commitments

- Working name "Fresher Index". Not confirmed by the user.
- The user asked for a "normal UI" and chose the Stripe Dashboard as the product it should sit closest to. Convention is the commitment.

## Evidence on Hand

Live Internshala listings. No testimonials, customers or benchmarks exist, and none may be invented.

## Product Principles

1. Every number can be traced to listings someone can open.
2. Say how the data was gathered, next to the data.
3. Job skills and workplace skills are separate lists; "communication" must not bury what can be taught.
4. Missing data is shown as missing, never as zero or as a trend.
