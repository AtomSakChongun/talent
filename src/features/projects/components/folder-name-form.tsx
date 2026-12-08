"use client";

import { useId, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";
import type { ActionFailure } from "@/types/action-result";

// Name a new folder or rename one, inside a table row.
export function FolderNameForm({
  initial = "",
  submitLabel,
  isTaken,
  onSubmit,
  onCancel,
}: {
  initial?: string;
  submitLabel: string;
  isTaken: (name: string) => boolean;
  /** Null when saved; a failure keeps the form open with its message. */
  onSubmit: (name: string) => Promise<ActionFailure | null>;
  onCancel: () => void;
}) {
  const { t } = useLocale();
  const id = useId();
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    // Caught here first; the backend says the same with a 422.
    if (isTaken(name)) {
      setError(t("docs.folderTaken"));
      return;
    }
    setBusy(true);
    const failure = await onSubmit(name.trim());
    setBusy(false);
    if (failure?.status === 422)
      setError(failure.fields?.name ?? failure.message);
  }

  return (
    <form className="documents-edit folder-form" onSubmit={submit}>
      <span className="document-icon folder" aria-hidden="true">
        <Icon name="folder" size={16} />
      </span>
      <div className="field">
        <label htmlFor={`${id}-name`}>{t("docs.folderName")}</label>
        <input
          id={`${id}-name`}
          value={name}
          autoFocus
          maxLength={80}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") onCancel();
          }}
        />
        {error && (
          <p className="field-error" id={`${id}-error`} role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="documents-edit-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          {t("common.cancel")}
        </button>
        <button
          type="submit"
          className="button secondary"
          disabled={!name.trim() || busy}
          aria-busy={busy}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
