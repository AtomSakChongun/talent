import { Icon } from "@/components/ui/icon";
import type { SkillLevel } from "@/types/models";
import type { ManagedSkill } from "../types";
import { LevelPicker } from "./level-picker";

// One skill on Manage skills, as a compact row: name and category, a
// proficiency meter you click to set the level, verification, and remove.
export function ManagedSkillCard({
  skill,
  canVerify,
  levels,
  onUpdate,
  onRemove,
}: {
  skill: ManagedSkill;
  canVerify: boolean;
  /** Proficiency choices from the backend (or the built-in levels). */
  levels: SkillLevel[];
  onUpdate: (updates: Partial<ManagedSkill>) => void;
  onRemove: () => void;
}) {
  // A level the backend no longer lists stays on the meter for skills that
  // already have it, so opening the page never changes anyone's level.
  const choices = levels.includes(skill.level)
    ? levels
    : [...levels, skill.level];

  return (
    <li className="card managed-skill-card">
      <div className="managed-skill-info">
        <h3>{skill.name}</h3>
        <p>{skill.category || "No category"}</p>
      </div>
      <LevelPicker
        label={`${skill.name} proficiency`}
        levels={choices}
        value={skill.level}
        onChange={(level) => onUpdate({ level })}
      />
      <div className="managed-skill-status">
        {canVerify ? (
          <button
            type="button"
            className={`verify-toggle ${skill.verified ? "on" : ""}`}
            aria-pressed={skill.verified}
            aria-label={`${skill.verified ? "Verified" : "Verify"} ${skill.name}`}
            onClick={() => onUpdate({ verified: !skill.verified })}
          >
            <Icon name="check" size={13} />
            {skill.verified ? "Verified" : "Verify"}
          </button>
        ) : skill.verified ? (
          <span className="verified-label">
            <Icon name="check" size={11} />
            Verified
          </span>
        ) : (
          <span className="unverified-label">Not verified</span>
        )}
      </div>
      <button
        type="button"
        className="managed-skill-remove"
        aria-label={`Remove ${skill.name}`}
        onClick={onRemove}
      >
        <Icon name="close" size={15} />
      </button>
    </li>
  );
}
