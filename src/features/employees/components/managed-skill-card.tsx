import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { SkillLevelMeter } from "@/components/ui/skill-level";
import type { SkillLevel } from "@/types/models";
import type { ManagedSkill } from "../types";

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
  const levelLabelId = `level-${skill.name.replace(/\W+/g, "-").toLowerCase()}`;

  return (
    <article className="card managed-skill-card">
      <div className="managed-skill-icon">
        {skill.name.slice(0, 2).toUpperCase()}
      </div>
      <div className="managed-skill-info">
        <div>
          <h2>{skill.name}</h2>
          {canVerify ? (
            <button
              className={`verify-toggle ${skill.verified ? "on" : ""}`}
              aria-pressed={skill.verified}
              onClick={() => onUpdate({ verified: !skill.verified })}
            >
              <Icon name="check" size={12} />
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
        <p>{skill.category}</p>
        <SkillLevelMeter level={skill.level} />
      </div>
      <div className="level-select">
        <span id={levelLabelId}>Proficiency</span>
        <Select
          labelledBy={levelLabelId}
          value={skill.level}
          onChange={(level) => onUpdate({ level })}
          // A level the backend no longer lists stays selectable on skills
          // that already have it.
          options={(levels.includes(skill.level)
            ? levels
            : [...levels, skill.level]
          ).map((level) => ({ value: level, label: level }))}
        />
      </div>
      <label className="goal-toggle">
        <input
          type="checkbox"
          checked={skill.goal}
          onChange={(event) => onUpdate({ goal: event.target.checked })}
        />
        <span />
        Development goal
      </label>
      <button
        className="icon-button danger"
        aria-label={`Remove ${skill.name}`}
        onClick={onRemove}
      >
        <Icon name="close" size={16} />
      </button>
    </article>
  );
}
