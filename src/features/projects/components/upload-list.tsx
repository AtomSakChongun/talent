"use client";

import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "@/stores/locale-store";
import type { Upload } from "../hooks/use-project-documents";
import { formatSize } from "../utils/format-size";
import { FileBadge } from "./file-badge";

// Files on their way to storage, each with its own progress or failure.
export function UploadList({
  uploads,
  onRetry,
  onDismiss,
}: {
  uploads: Upload[];
  onRetry: (key: number) => void;
  onDismiss: (key: number) => void;
}) {
  const { t } = useLocale();
  if (!uploads.length) return null;

  return (
    <section className="card upload-list" aria-label={t("docs.uploading")}>
      <ul>
        {uploads.map((upload) => (
          <li key={upload.key} className={upload.failed ? "failed" : ""}>
            {upload.failed ? (
              <span className="document-icon" aria-hidden="true">
                <Icon name="alert" size={16} />
              </span>
            ) : (
              <FileBadge
                fileName={upload.file.name}
                mimeType={upload.file.type}
              />
            )}
            <div className="upload-info">
              <div className="upload-line">
                <strong>{upload.file.name}</strong>
                <span className="cell-sub">
                  {upload.failed
                    ? formatSize(upload.file.size)
                    : `${upload.progress}% · ${formatSize(upload.file.size)}`}
                </span>
              </div>
              {upload.failed ? (
                <p className="field-error" role="alert">
                  {upload.failed}
                </p>
              ) : (
                <div
                  role="progressbar"
                  aria-label={t("docs.uploadingFile", {
                    name: upload.file.name,
                  })}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={upload.progress}
                >
                  <Progress value={upload.progress} />
                </div>
              )}
            </div>
            {upload.failed && (
              <div className="upload-actions">
                <button
                  className="button secondary"
                  onClick={() => onRetry(upload.key)}
                >
                  {t("common.tryAgain")}
                </button>
                <button
                  className="icon-button"
                  onClick={() => onDismiss(upload.key)}
                  aria-label={t("docs.dismissUpload", {
                    name: upload.file.name,
                  })}
                  title={t("docs.dismissUpload", { name: upload.file.name })}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
