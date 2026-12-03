import { formatMonth } from "@/utils/format-date";

/** "Jan 2025 – Dec 2026", "Jan 2025 – Present", or only the end when the start is unknown. */
export function resumePeriod(
  startedAt: string | null,
  endedAt: string | null,
  locale: "en" | "th",
  nowLabel: string,
) {
  const end = endedAt ? formatMonth(endedAt, locale) : nowLabel;
  return startedAt ? `${formatMonth(startedAt, locale)} – ${end}` : end;
}
