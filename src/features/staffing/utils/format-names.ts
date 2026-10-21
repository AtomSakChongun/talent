export function formatNames(names: string[]) {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(names);
}
