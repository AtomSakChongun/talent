import { SKILL_LEVELS, type SkillLevel } from "@/types/models";

// Four-step proficiency meter. It's a picture of the level, not a control;
// the level itself is set with a Select.
export function SkillLevelMeter({ level }: { level: SkillLevel }) {
  const step = SKILL_LEVELS.indexOf(level) + 1;
  return (
    <span
      className="skill-meter"
      role="img"
      aria-label={`${level}, level ${step} of ${SKILL_LEVELS.length}`}
    >
      {SKILL_LEVELS.map((item, index) => (
        <i key={item} className={index < step ? "filled" : ""} />
      ))}
    </span>
  );
}
