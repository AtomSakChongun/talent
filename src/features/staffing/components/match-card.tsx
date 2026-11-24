import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import type { Match } from "../types";
import { ScoreBreakdown } from "./score-breakdown";
import { jobTitleOf } from "@/utils/job-title";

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
  const { employee } = match;
  const isBest = rank === 1;

  return (
    <article className={`card match-card ${isBest ? "best" : ""}`}>
      {isBest && <div className="best-label">Best match</div>}
      <div className="rank">{rank}</div>
      <Avatar employee={employee} />
      <div className="match-person">
        <h2>{employee.name}</h2>
        <p>
          {jobTitleOf(employee.role)} · {employee.experience} years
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
              {match.matched.length} of {requiredSkillCount} required skills
            </strong>
            <small>
              {match.matched.join(", ") || "Transferable expertise"}
            </small>
          </p>
        </div>
        <div>
          <span className="reason-icon blue">
            <Icon name="clock" size={14} />
          </span>
          <p>
            <strong>
              {match.activeProjects
                ? `On ${match.activeProjects} ${match.activeProjects === 1 ? "project" : "projects"}`
                : "Free for new work"}
            </strong>
            <small>
              {match.activeProjects
                ? "Currently assigned elsewhere"
                : "Not on any project right now"}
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
            Shortlisted
          </>
        ) : (
          "Add to shortlist"
        )}
      </button>
    </article>
  );
}
