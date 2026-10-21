"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";

const SKILL_CATEGORIES = [
  "Engineering",
  "Design",
  "Cloud",
  "Leadership",
  "Data",
];

export function AddSkillForm({
  onAdd,
  onClose,
}: {
  onAdd: (name: string, category: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Engineering");

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed, category);
    setName("");
  }

  return (
    <form className="card add-skill-card" onSubmit={submit}>
      <div className="add-skill-title">
        <div>
          <h2>Add a new skill</h2>
          <p>Choose a capability to include in this profile.</p>
        </div>
        <button
          type="button"
          className="panel-close"
          onClick={onClose}
          aria-label="Close"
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
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Next.js"
          />
        </label>
        <div className="field">
          <span id="skill-category-label">Category</span>
          <Select
            labelledBy="skill-category-label"
            value={category}
            onChange={setCategory}
            options={SKILL_CATEGORIES.map((item) => ({
              value: item,
              label: item,
            }))}
          />
        </div>
        <button className="button primary" type="submit">
          Add to profile
        </button>
      </div>
    </form>
  );
}
