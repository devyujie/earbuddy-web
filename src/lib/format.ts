import type { Locale } from "@/i18n";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Writes a day as the site's two languages print it: "December 9, 2026" and "2026年12月9日". It does the
 * arithmetic itself rather than ask `Intl`, whose wording differs between the machine that pre-renders the
 * page and the browser that hydrates it. The date is taken as written (UTC), never shifted to a time zone.
 */
export function formatDate(iso: string, locale: Locale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  return locale === "en"
    ? `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`
    : `${year}年${Number(month)}月${Number(day)}日`;
}

/** A file size the way Windows shows it, in binary megabytes with one decimal: 13,256,648 bytes is "12.6 MB". */
export function formatBytes(bytes: number): string {
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** Minutes as "1 hr 36 min" or "1 小时 36 分", leaving out a part that is zero. */
export function formatDuration(minutes: number, locale: Locale): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  if (locale === "en") {
    return [hours ? `${hours} hr` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ");
  }
  return `${hours ? `${hours} 小时` : ""}${rest ? `${rest} 分` : ""}`;
}
