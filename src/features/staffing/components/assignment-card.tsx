import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { ProjectChips } from "@/components/ui/project-chips";
import { Tag } from "@/components/ui/tag";
import type { Project } from "@/types/models";
import type { CandidateState, Match } from "../types";
import { jobTitleOf } from "@/utils/job-title";

const SENT_LABELS: Partial<Record<CandidateState, string>> = {
  Pending: "Awaiting response",
  Accepted: "Joined",
  Declined: "Declined",
  Completed: "Completed",
  Cancelled: "Withdrawn",
};

const SENT_ICONS: Partial<Record<CandidateState, "clock" | "check" | "close">> =
  {
    Pending: "clock",
    Accepted: "check",
    Completed: "check",
  };

export function AssignmentCard({
  match,
  state,
  currentProjects,
  declineReason,
  canConfirm,
  onRemove,
  onInviteAgain,
  onToggleConfirm,
}: {
  match: Match;
  state: CandidateState;
  currentProjects: Project[];
  declineReason?: string;
  canConfirm: boolean;
  onRemove: () => void;
  /** Put someone who declined back on the shortlist. */
  onInviteAgain: () => void;
  onToggleConfirm: () => void;
}) {
  const { employee } = match;
  const confirmed = state === "Confirmed";
  const sentLabel = SENT_LABELS[state];

  return (
    <div
      className={`card assignment-card ${confirmed ? "confirmed" : ""} ${state.toLowerCase()}`}
    >
      <Avatar employee={employee} />
      <div className="assignment-person">
        <h3>{employee.name}</h3>
        <p>{jobTitleOf(employee.role)}</p>
        <div className="tags">
          {match.matched.map((skill) => (
            <Tag key={skill}>{skill}</Tag>
          ))}
        </div>
        {declineReason && (
          <p className="decline-reason">“{declineReason}”</p>
        )}
      </div>
      <div className="workload-box">
        <span>Current projects</span>
        <ProjectChips projects={currentProjects} empty="Free for new work" />
      </div>
      <div className="assignment-score">
        <strong>{match.score}%</strong>
        <span>match</span>
      </div>
      <div className="assignment-actions">
        {sentLabel ? (
          <>
            <span className={`decision-status ${state.toLowerCase()}`}>
              <Icon name={SENT_ICONS[state] ?? "close"} size={12} />
              {sentLabel}
            </span>
            {state === "Declined" && (
              <button
                className="button secondary"
                aria-label={`Invite ${employee.name} again`}
                onClick={onInviteAgain}
              >
                Invite again
              </button>
            )}
          </>
        ) : (
          <>
            <button
              className="icon-button danger"
              aria-label={`Remove ${employee.name} from shortlist`}
              onClick={onRemove}
            >
              <Icon name="close" />
            </button>
            <button
              className={`button ${confirmed ? "selected-button" : "primary"}`}
              onClick={onToggleConfirm}
              disabled={!canConfirm}
              aria-pressed={confirmed}
              title={
                canConfirm ? undefined : "All seats on this project are filled"
              }
            >
              {confirmed ? (
                <>
                  <Icon name="check" />
                  Confirmed
                </>
              ) : (
                "Confirm"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
