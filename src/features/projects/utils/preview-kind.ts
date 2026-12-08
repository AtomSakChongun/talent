export type PreviewKind =
  "image" | "pdf" | "video" | "audio" | "text" | "word" | "sheet" | "none";

const TEXT_EXTENSIONS = ["txt", "md", "json", "log", "xml", "yml", "yaml"];
const SHEET_EXTENSIONS = ["xlsx", "xlsm", "xls", "ods", "csv"];

/** How the viewer can show a file, from its name and MIME type. */
export function previewKind(fileName: string, mimeType: string): PreviewKind {
  const ext = fileName.includes(".")
    ? fileName.split(".").pop()!.toLowerCase()
    : "";
  if (ext === "pdf" || mimeType === "application/pdf") return "pdf";
  if (ext === "docx") return "word";
  if (SHEET_EXTENSIONS.includes(ext)) return "sheet";
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("text/") || TEXT_EXTENSIONS.includes(ext))
    return "text";
  return "none";
}
