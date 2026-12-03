// Dates read the same on the server and in every browser.
const TIME_ZONE = "Asia/Bangkok";

/**
 * Takes a date (2026-11-24) or a UTC timestamp, shown in local time.
 * Thai uses th-TH, so years are Buddhist era (2 ธ.ค. 2569).
 */
export function formatDate(date: string, locale: "en" | "th" = "en") {
  if (!date) return "";
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date.includes("T") ? date : `${date}T12:00:00Z`));
}

/** Month and year, e.g. "Dec 2026" or "ธ.ค. 2569". */
export function formatMonth(date: string, locale: "en" | "th" = "en") {
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}
