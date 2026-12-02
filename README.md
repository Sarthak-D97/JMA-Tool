# Fresher Index

Shows which job roles and skills employers in India want from freshers, and emails the report every Friday evening.

- **Overview**: most hired roles and most wanted skills, ranked separately for tech and non-tech, what is rising, and a map of which skills serve which roles.
- **Roles**: pay, skills to teach, cities and live openings for each role.
- **Skills**: which roles ask for each skill.
- Filter by field, portal and week.

## Put it on Vercel

1. Push this folder to a GitHub repository and import it at vercel.com/new. Or run `vercel` in this folder.
2. In the project, open **Storage**, create a **Blob** store with **Private** access, and connect it. Reports are kept there.
3. In **Settings > Environment Variables**, add these for Production:

   | Name | Value |
   |---|---|
   | `CRON_SECRET` | Any random string of 16 or more letters and numbers |
   | `REPORT_TO` | Who gets the report. Separate several addresses with commas |
   | `SMTP_URL` | Your mail account, see below |
   | `REPORT_FROM` | Sender address. Needed for Resend, optional for Gmail |
   | `JSEARCH_API_KEY` | Optional. Adds LinkedIn, Shine, Jooble and other portals |

4. Redeploy so the variables take effect, then build the first report. It takes one to two minutes:

   ```bash
   curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://YOUR-SITE.vercel.app/api/report
   ```

After that it runs by itself every Friday at 5:30 pm India time (`vercel.json`, 12:00 UTC). On Vercel's Hobby plan it can start any time up to 6:30 pm.

### Email

- **Gmail**: turn on 2-step verification, create an app password, then use
  `smtps://you%40gmail.com:app-password@smtp.gmail.com:465`
  Write `@` in the address as `%40` and leave the spaces out of the app password. A company Google account may have app passwords turned off.
- **Resend**: `smtps://resend:re_your_key@smtp.resend.com:465`, with `REPORT_FROM` on a domain you have verified there.

To email the latest saved report again without collecting new data, add `?resend=1` to the address above.

### LinkedIn and other portals

Get a free key at https://app.openwebninja.com/api/jsearch and add it as `JSEARCH_API_KEY`. It reads Google's job index, so Google decides which portals appear. **Naukri is not in that index**, so this does not add Naukri. One run uses 24 of the free plan's 200 requests a month, so five Fridays fit with 80 to spare. Manual runs use the same allowance.

## Run it locally

```bash
cp .env.example .env.local   # fill in CRON_SECRET at least
npm install
npm run dev
curl -H "Authorization: Bearer YOUR_CRON_SECRET" http://localhost:3000/api/report
```

Reports are saved to `data/`. `npm test` checks the parsing, grouping and ranking rules.

## How the numbers work

- **Companies, not adverts.** A company counts once per role or skill, however many openings it posts.
- **Internshala** is read in full: every live listing marked "No experience required". Internships and senior titles are left out.
- **JSearch** is a sample: 12 cities, two searches each ("fresher jobs" and LinkedIn's "trainee jobs"). It searches by city, not by job type, so our own keywords do not decide which roles look common. An advert counts only if it invites freshers.
- **Change** compares share of companies with a report at least five days older, using only sources that worked both times. "Rising" means the gain is larger than the normal wobble for that many companies.
- **Typical pay** is the median of the lowest and highest pay listed, one value per company.
- **Tech** is software and IT, data and AI, and core engineering. Everything else is **non-tech**. To move a field, edit `TECH` in `src/lib/taxonomy.ts`.
- Roles and skills are grouped by the rules in `src/lib/taxonomy.ts`. Reports store the original titles, so a better rule also improves past weeks.

If a portal changes its pages or blocks the request, the run leaves that portal out and says so in the email and on the dashboard. If nothing can be read, you get an email saying the run failed.

## Before you rely on it

- Internshala's robots.txt allows the pages this reads, but its terms restrict data mining. Get your company's approval, or written permission from Internshala.
- The dashboard has no login. Anyone with the link can read it. It holds only public job data, and search engines are told not to list it.
- Vercel's terms limit the free Hobby plan to personal or non-commercial use, so plan on Pro for a company tool.
