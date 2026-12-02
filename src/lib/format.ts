export const number = (n: number) => n.toLocaleString("en-IN");
export const percent = (share: number) => (share >= 0.0995 || share === 0 ? `${Math.round(share * 100)}%` : `${(share * 100).toFixed(1)}%`);
export const points = (change: number) => {
  const p = Math.round(change * 1000) / 10;
  return `${p > 0 ? "+" : p < 0 ? "\u2212" : ""}${Math.abs(p).toFixed(1)}`;
};

const lakh = (n: number) => +(n / 100_000).toFixed(1);
export const pay = (range: [number, number] | null) =>
  range ? `₹${lakh(range[0])}${lakh(range[1]) > lakh(range[0]) ? `–${lakh(range[1])}` : ""} LPA` : null;

export const day = (date: string, long = false) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: long ? "long" : "short", year: "numeric", timeZone: "UTC" }).format(new Date(date));

export const age = (days: number | null) => (days === null ? "" : days === 0 ? "today" : days === 1 ? "yesterday" : days < 7 ? `${days} days ago` : days < 14 ? "1 week ago" : `${Math.floor(days / 7)} weeks ago`);

export const and = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

export const SOURCE_NAME = { internshala: "Internshala", jsearch: "Google Jobs" } as const;

// Names the portals that really have openings in the report, and the big ones that do not.
export function coverage(portals: { name: string }[]): { on: string; gap: string } {
  const names = portals.map((p) => p.name);
  const rest = names.length - 3;
  const missing = ["LinkedIn", "Naukri"].filter((n) => !names.includes(n));
  return {
    on: and(rest > 1 ? [...names.slice(0, 3), `${rest} other portals`] : names),
    gap: missing.length ? `${and(missing)} ${missing.length > 1 ? "are" : "is"} not included, so this is not the whole market.` : "",
  };
}
