"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";
import type { ProjectDocument } from "../types";
import { previewKind } from "../utils/preview-kind";
import { FileBadge } from "./file-badge";

// Big sheets and text files would freeze the page; show the start.
const MAX_ROWS = 500;
const MAX_TEXT = 200_000;

type Sheet = { name: string; rows: string[][]; truncated: boolean };

// Opens a document in place: the browser shows PDFs, images, media and text
// itself; Word and Excel files are rendered by libraries loaded on demand.
// The file comes from a signed storage URL asked for on opening, since they
// expire within minutes.
export function DocumentViewer({
  document: doc,
  getUrl,
  onDownload,
  onClose,
}: {
  document: ProjectDocument;
  /** A fresh signed URL, or null when it couldn't be had (already reported). */
  getUrl: () => Promise<string | null>;
  onDownload: () => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const kind = previewKind(doc.fileName, doc.mimeType);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  // Word, Excel and text are fetched and rendered here; the rest the
  // browser shows straight from the URL.
  const rendersHere = kind === "word" || kind === "sheet" || kind === "text";
  const [rendered, setRendered] = useState(false);
  const [text, setText] = useState<{ body: string; truncated: boolean }>();
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    // No close() on cleanup: it fires `close` → onClose, and Strict Mode's
    // extra cleanup would shut the viewer right after it opens. Unmounting
    // removes the dialog from the top layer anyway.
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (kind === "none") return;
    let cancelled = false;
    getUrl().then((signed) => {
      if (cancelled) return;
      if (signed) setUrl(signed);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
    // Once per document: the key on this component changes with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!url || !rendersHere) return;
    let cancelled = false;
    (async () => {
      try {
        // Cross-origin from storage; the signed URL needs no credentials.
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${response.status}`);
        const blob = await response.blob();
        if (kind === "text") {
          const body = await blob.text();
          if (!cancelled)
            setText({
              body: body.slice(0, MAX_TEXT),
              truncated: body.length > MAX_TEXT,
            });
        } else if (kind === "word") {
          const { renderAsync } = await import("docx-preview");
          const target = wordRef.current;
          if (cancelled || !target) return;
          target.replaceChildren();
          await renderAsync(blob, target, undefined, {
            className: "docx",
            inWrapper: true,
            ignoreLastRenderedPageBreak: true,
          });
        } else {
          const XLSX = await import("xlsx");
          const book = XLSX.read(await blob.arrayBuffer());
          const parsed = book.SheetNames.map((name) => {
            const rows = XLSX.utils.sheet_to_json<string[]>(book.Sheets[name], {
              header: 1,
              defval: "",
              raw: false,
              blankrows: false,
            });
            return {
              name,
              rows: rows.slice(0, MAX_ROWS),
              truncated: rows.length > MAX_ROWS,
            };
          });
          if (!cancelled) setSheets(parsed);
        }
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setRendered(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url, kind, rendersHere]);

  const sheet = sheets[sheetIndex];
  const width = sheet ? Math.max(0, ...sheet.rows.map((row) => row.length)) : 0;
  const unsupported = kind === "none" || failed;

  return (
    <dialog
      ref={dialogRef}
      className="document-viewer"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="viewer-head">
        <FileBadge fileName={doc.fileName} mimeType={doc.mimeType} />
        <div className="viewer-title">
          <h2 id={titleId}>{doc.name}</h2>
          <span className="cell-sub">{doc.fileName}</span>
        </div>
        <button className="button secondary" onClick={onDownload}>
          <Icon name="download" size={16} />
          {t("docs.downloadShort")}
        </button>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label={t("docs.closeViewer")}
          autoFocus
        >
          <Icon name="close" size={18} />
        </button>
      </header>

      <div className={`viewer-body viewer-${unsupported ? "none" : kind}`}>
        {!failed && kind !== "none" && (!url || (rendersHere && !rendered)) && (
          <p className="viewer-status" role="status">
            {t("docs.previewLoading")}
          </p>
        )}

        {unsupported ? (
          <div className="empty-state viewer-empty">
            <div className="empty-icon">
              <Icon name="file" size={22} />
            </div>
            <h2>{failed ? t("docs.previewFailed") : t("docs.previewNone")}</h2>
            <p>{t("docs.previewNoneBody")}</p>
            <button className="button secondary" onClick={onDownload}>
              {t("docs.downloadShort")}
            </button>
          </div>
        ) : !url ? null : kind === "pdf" ? (
          <iframe src={url} title={doc.name} />
        ) : kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element -- a signed, expiring URL; nothing for next/image to optimise
          <img src={url} alt={doc.name} />
        ) : kind === "video" ? (
          <video src={url} controls />
        ) : kind === "audio" ? (
          <audio src={url} controls />
        ) : kind === "text" ? (
          text && (
            <>
              <pre>{text.body}</pre>
              {text.truncated && (
                <p className="viewer-note">{t("docs.previewTruncated")}</p>
              )}
            </>
          )
        ) : kind === "word" ? (
          <div ref={wordRef} className="viewer-word" />
        ) : (
          sheet && (
            <>
              {sheets.length > 1 && (
                <div className="viewer-tabs" role="tablist">
                  {sheets.map((item, index) => (
                    <button
                      key={item.name}
                      role="tab"
                      aria-selected={index === sheetIndex}
                      onClick={() => setSheetIndex(index)}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="viewer-sheet">
                {sheet.rows.length === 0 ? (
                  <p className="viewer-note">{t("docs.sheetEmpty")}</p>
                ) : (
                  <table>
                    <tbody>
                      {sheet.rows.map((row, r) => (
                        <tr key={r}>
                          <th scope="row">{r + 1}</th>
                          {Array.from({ length: width }, (_, c) => (
                            <td key={c}>{row[c] ?? ""}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {sheet.truncated && (
                <p className="viewer-note">
                  {t("docs.sheetTruncated", { count: MAX_ROWS })}
                </p>
              )}
            </>
          )
        )}
      </div>
    </dialog>
  );
}
