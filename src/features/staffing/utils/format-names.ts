export function formatNames(names: string[], locale: "en" | "th" = "en") {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
}
