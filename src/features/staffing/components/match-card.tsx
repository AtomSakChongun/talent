"use client";

import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import type { Match } from "../types";
import { ScoreBreakdown } from "./score-breakdown";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

export function MatchCard({
  match,
  rank,
  requiredSkillCount,
  shortlisted,
  sentLabel,
  onToggleShortlist,
}: {
  match: Match;
  rank: number;
  requiredSkillCount: number;
  shortlisted: boolean;
  /** Set when they already have an open request, so can't be added. */
  sentLabel?: string;
  onToggleShortlist: () => void;
}) {
  const { t } = useLocale();
  const { employee } = match;
  const isBest = rank === 1;

  return (
    <article className={`card match-card ${isBest ? "best" : ""}`}>
      {isBest && <div className="best-label">{t("match.best")}</div>}
      <div className="rank">{rank}</div>
      <Avatar employee={employee} />
      <div className="match-person">
        <h2>{employee.name}</h2>
        <p>
          {jobTitleOf(employee.role)} ·{" "}
          {t(employee.experience === 1 ? "common.year" : "common.years", {
            count: employee.experience,
          })}
        </p>
        <div className="tags">
          {employee.skills.slice(0, 4).map((skill) => (
            <Tag key={skill} muted={!match.matched.includes(skill)}>
              {skill}
            </Tag>
          ))}
        </div>
      </div>
      <div className="match-reasons">
        <div>
          <span className="reason-icon">
            <Icon name="check" size={14} />
          </span>
          <p>
            <strong>
              {t("match.skillsOf", {
                count: match.matched.length,
                total: requiredSkillCount,
              })}
            </strong>
            <small>{match.matched.join(", ") || t("match.transferable")}</small>
          </p>
        </div>
        <div>
          <span className="reason-icon blue">
            <Icon name="clock" size={14} />
          </span>
          <p>
            <strong>
              {match.activeProjects
                ? t(
                    match.activeProjects === 1
                      ? "profile.onProjects.one"
                      : "profile.onProjects.other",
                    { count: match.activeProjects },
                  )
                : t("common.freeForWork")}
            </strong>
            <small>
              {match.activeProjects
                ? t("match.elsewhere")
                : t("match.notOnAny")}
            </small>
          </p>
        </div>
      </div>
      <ScoreBreakdown match={match} />
      <button
        className={`button ${shortlisted ? "selected-button" : "secondary"}`}
        onClick={onToggleShortlist}
        aria-pressed={shortlisted}
        disabled={Boolean(sentLabel)}
      >
        {sentLabel ? (
          sentLabel
        ) : shortlisted ? (
          <>
            <Icon name="check" />
            {t("match.shortlisted")}
          </>
        ) : (
          t("match.add")
        )}
      </button>
    </article>
  );
}
