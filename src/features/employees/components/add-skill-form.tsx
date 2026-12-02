"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { useLocale } from "@/stores/locale-store";

export function AddSkillForm({
  categories,
  initialName = "",
  onAdd,
  onClose,
}: {
  /** Category names from the backend (or the built-in fallback). */
  categories: string[];
  /** A skill name to start with; its category is then left for the user. */
  initialName?: string;
  /** Resolves with an error message, or null once the skill is added. */
  onAdd: (name: string, category: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const [name, setName] = useState(initialName);
  // A suggested skill has no category, so the user picks one.
  const [category, setCategory] = useState(
    initialName ? "" : (categories[0] ?? ""),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t("addSkill.enterName"));
      return;
    }
    if (!category) {
      setError(t("skills.err.categoryList"));
      return;
    }
    setSaving(true);
    const failed = await onAdd(trimmed, category);
    setSaving(false);
    setError(failed);
    if (!failed) setName("");
  }

  return (
    <form
      className="add-skill-panel"
      onSubmit={submit}
      aria-labelledby="add-skill-heading"
    >
      <div className="add-skill-title">
        <div>
          <h3 id="add-skill-heading">{t("addSkill.title")}</h3>
          <p>{t("addSkill.lede")}</p>
        </div>
        <button
          type="button"
          className="panel-close"
          onClick={onClose}
          aria-label={t("addSkill.close")}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="add-skill-fields">
        <label className="field">
          <span>{t("addSkill.name")}</span>
          <input
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            placeholder={t("addSkill.namePh")}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "add-skill-error" : undefined}
          />
        </label>
        <div className="field">
          <span id="skill-category-label">{t("addSkill.category")}</span>
          <Select
            labelledBy="skill-category-label"
            value={category}
            onChange={(value) => {
              setCategory(value);
              setError(null);
            }}
            placeholder={t("addSkill.categoryPh")}
            options={categories.map((item) => ({
              value: item,
              label: item,
            }))}
          />
        </div>
        <button
          className="button ink"
          type="submit"
          disabled={saving}
          aria-busy={saving}
        >
          {saving ? t("common.adding") : t("addSkill.submit")}
        </button>
      </div>
      {error && (
        <p
          className="field-error add-skill-error"
          id="add-skill-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </form>
  );
}
