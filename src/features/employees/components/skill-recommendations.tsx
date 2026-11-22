"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useProjects } from "@/stores/projects-store";

const CATEGORY_GUESS: Record<string, string> = {
  Figma: "Design",
  "UX Research": "Design",
  "Design Systems": "Design",
  AWS: "Cloud",
  Firebase: "Cloud",
};

// Skills that open projects ask for and this person doesn't list yet,
// most requested first.
export function SkillRecommendations({
  skillNames,
  onAdd,
}: {
  skillNames: string[];
  onAdd: (name: string, category: string) => void | Promise<void>;
}) {
  const { projects } = useProjects();
  // The skill being added, so a second click can't add it twice.
  const [adding, setAdding] = useState<string | null>(null);
  const demand = new Map<string, number>();
  for (const project of projects) {
    if (project.status === "Completed") continue;
    for (const skill of project.skills) {
      if (!skillNames.includes(skill)) {
        demand.set(skill, (demand.get(skill) ?? 0) + 1);
      }
    }
  }
  const recommendations = [...demand]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3);

  return (
    <aside className="card skill-guidance">
      <h2>Skills in demand</h2>
      <p>Required by open projects but not on this profile yet.</p>
      {recommendations.length ? (
        recommendations.map(([name, count]) => {
          const category = CATEGORY_GUESS[name] ?? "Engineering";
          return (
            <div className="recommended-skill" key={name}>
              <div>
                <strong>{name}</strong>
                <span>
                  {count} open {count === 1 ? "project" : "projects"}
                </span>
              </div>
              <button
                type="button"
                className="button secondary"
                aria-label={`Add ${name}`}
                disabled={adding !== null}
                aria-busy={adding === name}
                onClick={async () => {
                  setAdding(name);
                  try {
                    await onAdd(name, category);
                  } finally {
                    setAdding(null);
                  }
                }}
              >
                <Icon name="plus" size={14} />
                Add
              </button>
            </div>
          );
        })
      ) : (
        <p className="team-empty">
          This profile already covers every skill open projects ask for.
        </p>
      )}
    </aside>
  );
}
