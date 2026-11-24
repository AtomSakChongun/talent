// Dates read the same on the server and in every browser.
const TIME_ZONE = "Asia/Bangkok";

/** Takes a date (2026-11-24) or a UTC timestamp, shown in local time. */
export function formatDate(date: string) {
  if (!date) return "TBD";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date.includes("T") ? date : `${date}T12:00:00Z`));
}
