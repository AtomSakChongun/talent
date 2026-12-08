"use client";

import { useId, useState, type FormEvent } from "react";
import { Select, type SelectOption } from "@/components/ui/select";
import { useLocale } from "@/stores/locale-store";
import type { ActionFailure } from "@/types/action-result";
import type {
  DocumentCategory,
  DocumentChange,
  ProjectDocument,
} from "../types";

// Select needs a value for "no folder"; folder ids start at 1.
export const TOP_LEVEL = 0;

// Rename, retype or move a document, inside its table row.
export function DocumentEditForm({
  document: doc,
  categories,
  folders,
  onSave,
  onCancel,
}: {
  document: ProjectDocument;
  categories: SelectOption<DocumentCategory>[];
  /** Every folder, labelled with its path, plus TOP_LEVEL. */
  folders: SelectOption<number>[];
  /** Null when saved; a failure keeps the form open with its messages. */
  onSave: (change: DocumentChange) => Promise<ActionFailure | null>;
  onCancel: () => void;
}) {
  const { t } = useLocale();
  const id = useId();
  const [name, setName] = useState(doc.name);
  const [category, setCategory] = useState(doc.category);
  const [folder, setFolder] = useState(doc.folderId ?? TOP_LEVEL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    // Only what changed: leaving folderId out keeps the file where it is.
    const change: DocumentChange = {};
    if (name.trim() !== doc.name) change.name = name.trim();
    if (category !== doc.category) change.category = category;
    const folderId = folder === TOP_LEVEL ? null : folder;
    if (folderId !== doc.folderId) change.folderId = folderId;
    if (!Object.keys(change).length) return onCancel();

    setBusy(true);
    const failure = await onSave(change);
    setBusy(false);
    if (failure?.status === 422)
      setErrors(failure.fields ?? { name: failure.message });
  }

  const errorOf = (field: string) =>
    errors[field] && (
      <p className="field-error" id={`${id}-${field}-error`} role="alert">
        {errors[field]}
      </p>
    );

  return (
    <form className="documents-edit with-folder" onSubmit={submit}>
      <div className="field">
        <label htmlFor={`${id}-name`}>{t("docs.name")}</label>
        <input
          id={`${id}-name`}
          value={name}
          autoFocus
          maxLength={120}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((current) => ({ ...current, name: "" }));
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") onCancel();
          }}
        />
        {errorOf("name")}
      </div>
      <div className="field">
        <span id={`${id}-cat`}>{t("docs.category")}</span>
        <Select<DocumentCategory>
          labelledBy={`${id}-cat`}
          value={category}
          options={categories}
          onChange={setCategory}
          invalid={Boolean(errors.category)}
        />
        {errorOf("category")}
      </div>
      <div className="field">
        <span id={`${id}-folder`}>{t("docs.folder")}</span>
        <Select<number>
          labelledBy={`${id}-folder`}
          value={folder}
          options={folders}
          onChange={setFolder}
          invalid={Boolean(errors.folder_id)}
        />
        {errorOf("folder_id")}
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
          {busy ? t("common.saving") : t("docs.save")}
        </button>
      </div>
    </form>
  );
}
