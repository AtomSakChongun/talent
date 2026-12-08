import { previewKind } from "../utils/preview-kind";

// The file's extension in a tinted square, so PDFs, Word and Excel files
// can be told apart down a long list without reading every name.
export function FileBadge({
  fileName,
  mimeType,
}: {
  fileName: string;
  mimeType: string;
}) {
  const ext = fileName.includes(".")
    ? fileName.split(".").pop()!.slice(0, 4).toUpperCase()
    : "";
  return (
    <span
      className={`document-icon file-badge ${previewKind(fileName, mimeType)}`}
      aria-hidden="true"
    >
      {ext || "FILE"}
    </span>
  );
}
