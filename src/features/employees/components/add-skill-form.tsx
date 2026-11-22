"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";

export function AddSkillForm({
  categories,
  onAdd,
  onClose,
}: {
  /** Category names from the backend (or the built-in fallback). */
  categories: string[];
  /** Resolves with an error message, or null once the skill is added. */
  onAdd: (name: string, category: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a skill name.");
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
          <h3 id="add-skill-heading">Add a skill</h3>
          <p>
            It’s saved to the profile straight away, at the lowest proficiency.
          </p>
        </div>
        <button
          type="button"
          className="panel-close"
          onClick={onClose}
          aria-label="Close add skill"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="add-skill-fields">
        <label className="field">
          <span>Skill name</span>
          <input
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            placeholder="e.g. Next.js"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "add-skill-error" : undefined}
          />
        </label>
        <div className="field">
          <span id="skill-category-label">Category</span>
          <Select
            labelledBy="skill-category-label"
            value={category}
            onChange={setCategory}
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
          {saving ? "Adding…" : "Add to profile"}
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
