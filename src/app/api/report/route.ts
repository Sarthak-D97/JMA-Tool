import { revalidateTag } from "next/cache";
import { analyse } from "@/lib/analyse.ts";
import { collect } from "@/lib/collect.ts";
import { reportEmail, sendMail } from "@/lib/email.ts";
import { listDates, loadReport, previousDate, saveReport } from "@/lib/store.ts";
import { GROUPS } from "@/lib/taxonomy.ts";

export const maxDuration = 300;

// Called by Vercel Cron every Friday (vercel.json). Add ?resend=1 to email the latest saved report without collecting again.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : url.origin;
  try {
    const resend = url.searchParams.has("resend");
    const latest = resend ? (await listDates())[0] : null;
    const report = latest ? await loadReport(latest) : resend ? null : await collect();
    if (!report) return Response.json({ error: "There is no saved report to send." }, { status: 404 });
    if (!resend) {
      await saveReport(report);
      revalidateTag("reports", { expire: 0 });
    }
    const before = previousDate(await listDates(), report.date);
    const previous = before ? await loadReport(before) : null;
    const analysis = analyse(report, previous);
    const groups = GROUPS.map((name) => ({ name, analysis: analyse(report, previous, { field: name }) }));
    await sendMail(reportEmail(analysis, groups, report.date, report.sources, site));
    return Response.json({ date: report.date, openings: analysis.listings, companies: analysis.companies, sources: report.sources, emailed: true });
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error("Weekly report failed:", e);
    // Silence on a Friday looks like "no news", so say that it failed. If mail itself is broken, the log above is the record.
    await sendMail({ subject: "The weekly fresher job report did not run", text: `The report stopped with this error:\n\n${reason}\n\nThe dashboard still shows the last good report: ${site}` }).catch(() => {});
    return Response.json({ error: reason }, { status: 500 });
  }
}
