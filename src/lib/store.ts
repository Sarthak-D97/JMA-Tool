import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { get, list, put } from "@vercel/blob";
import type { Report } from "./collect.ts";

// One JSON file per report: Vercel Blob when a store is connected, the local data folder otherwise.
const onBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const folder = join(process.cwd(), "data");
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function listDates(): Promise<string[]> {
  // shortcut: one page of 1,000 files is 19 years of Fridays.
  const names = onBlob() ? (await list({ prefix: "reports/" })).blobs.map((b) => b.pathname.slice(8)) : await readdir(folder).catch(() => []);
  return names.map((n) => n.replace(/\.json$/, "")).filter((d) => DATE.test(d)).sort().reverse();
}

export async function loadReport(date: string): Promise<Report | null> {
  if (!DATE.test(date)) return null;
  if (!onBlob()) return JSON.parse(await readFile(join(folder, `${date}.json`), "utf8"));
  const file = await get(`reports/${date}.json`, { access: "private", useCache: false });
  return file?.statusCode === 200 ? new Response(file.stream).json() : null;
}

export async function saveReport(report: Report): Promise<void> {
  const body = JSON.stringify(report);
  if (onBlob()) {
    await put(`reports/${report.date}.json`, body, { access: "private", allowOverwrite: true, contentType: "application/json" });
  } else if (process.env.VERCEL) {
    throw new Error("No Blob store is connected to this Vercel project, so the report cannot be saved.");
  } else {
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, `${report.date}.json`), body);
  }
}

// A test run midweek must not become the baseline for Friday, so the comparison is at least five days older.
export const previousDate = (dates: string[], date: string): string | null =>
  dates.find((d) => Date.parse(date) - Date.parse(d) >= 5 * 86_400_000) ?? null;
