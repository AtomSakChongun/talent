"use client";

import { SKILL_LEVELS, type SkillLevel } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

// Four-step proficiency meter. It's a picture of the level, not a control;
// the level itself is set with a Select.
export function SkillLevelMeter({ level }: { level: SkillLevel }) {
  const { t } = useLocale();
  const step = SKILL_LEVELS.indexOf(level) + 1;
  return (
    <span
      className="skill-meter"
      role="img"
      aria-label={t("meter.label", {
        level,
        step,
        total: SKILL_LEVELS.length,
      })}
    >
      {SKILL_LEVELS.map((item, index) => (
        <i key={item} className={index < step ? "filled" : ""} />
      ))}
    </span>
  );
}
