"use client";

import { Icon } from "@/components/ui/icon";
import type { SkillLevel, SkillRequest } from "@/types/models";
import type { ManagedSkill } from "../types";
import { LevelPicker } from "./level-picker";
import { useLocale } from "@/stores/locale-store";

// One skill on Manage skills, as a compact row: name and category, a
// proficiency meter you click to set the level, verification, and remove.
// A raise waiting for approval shows as a tag and a hatched meter; asking
// for and answering requests happens in the panels above the list.
export function ManagedSkillCard({
  skill,
  canVerify,
  levels,
  savedLevel,
  request,
  needsApproval,
  reviewerLabel,
  onUpdate,
  onRemove,
}: {
  skill: ManagedSkill;
  canVerify: boolean;
  /** Proficiency choices from the backend (or the built-in levels). */
  levels: SkillLevel[];
  /** The level everyone else sees; undefined for a skill not saved yet. */
  savedLevel?: SkillLevel;
  /** An open request to raise this skill. */
  request?: SkillRequest;
  /** The person editing must ask before raising a level. */
  needsApproval: boolean;
  /** Who approves raises, e.g. the team lead's name. */
  reviewerLabel: string;
  onUpdate: (updates: Partial<ManagedSkill>) => void;
  onRemove: () => void;
}) {
  // A level the backend no longer lists stays on the meter for skills that
  // already have it, so opening the page never changes anyone's level.
  const { t } = useLocale();
  const choices = levels.includes(skill.level)
    ? levels
    : [...levels, skill.level];

  return (
    <li className="card managed-skill-card">
      <div className="managed-skill-info">
        <h3>{skill.name}</h3>
        <p>
          {skill.category || t("skillCard.noCategory")}
          {request && (
            <span className="skill-pending-tag">
              <Icon name="clock" size={11} />
              {t("skillCard.requested", { level: request.to })}
            </span>
          )}
        </p>
      </div>
      <LevelPicker
        label={t("skillCard.proficiency", { name: skill.name })}
        levels={choices}
        value={request ? request.from : skill.level}
        onChange={(level) => onUpdate({ level })}
        pending={request ? { from: request.from, to: request.to } : undefined}
        // Employees lower a level here; a raise is a request.
        max={needsApproval ? savedLevel : undefined}
        maxReason={t("skillCard.useRequest", { reviewer: reviewerLabel })}
        // One request per skill: while it waits, the level is locked for
        // the person who asked.
        disabled={Boolean(request) && needsApproval}
        disabledReason={t("skillCard.waiting", { reviewer: reviewerLabel })}
      />
      <div className="managed-skill-status">
        {canVerify ? (
          // A switch, not a button: verification is a state that stays on,
          // and the track shows it at a glance down the list.
          <button
            type="button"
            role="switch"
            className="verify-switch"
            aria-checked={skill.verified}
            aria-label={t("skillCard.verifiedName", { name: skill.name })}
            onClick={() => onUpdate({ verified: !skill.verified })}
          >
            <span className="verify-switch-track" aria-hidden="true" />
            {t("common.verified")}
          </button>
        ) : skill.verified ? (
          <span className="verified-label">
            <Icon name="check" size={11} />
            {t("common.verified")}
          </span>
        ) : (
          <span className="unverified-label">{t("common.notVerified")}</span>
        )}
      </div>
      <button
        type="button"
        className="managed-skill-remove"
        aria-label={t("common.removeName", { name: skill.name })}
        onClick={onRemove}
      >
        <Icon name="close" size={15} />
      </button>
    </li>
  );
}
