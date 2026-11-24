import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { SoonButton } from "@/components/ui/soon-button";
import type { Employee, Project } from "@/types/models";

export function DecisionPanel({
  project,
  accepted,
  pending,
  confirmed,
  sending,
  onFinalize,
}: {
  project: Project;
  accepted: Employee[];
  pending: Employee[];
  confirmed: Employee[];
  /** A request is on its way. */
  sending: boolean;
  onFinalize: () => void;
}) {
  const filled = accepted.length + pending.length + confirmed.length;
  const openSeats = Math.max(0, project.teamSize - filled);
  const sent = accepted.length + pending.length > 0;

  return (
    <aside className="card decision-panel">
      <span className="status matching">Decision summary</span>
      <h2>{project.name}</h2>
      <p>{project.client}</p>
      <div className="decision-meta">
        <div>
          <span>Team needed</span>
          <strong>{project.teamSize} people</strong>
        </div>
        <div>
          <span>Accepted</span>
          <strong className="green-text">
            {accepted.length} of {project.teamSize}
          </strong>
        </div>
        {pending.length > 0 && (
          <div>
            <span>Awaiting response</span>
            <strong>{pending.length}</strong>
          </div>
        )}
        <div>
          <span>Ready to send</span>
          <strong>{confirmed.length}</strong>
        </div>
      </div>
      <div
        className="team-stack"
        aria-label={`${filled} of ${project.teamSize} seats filled`}
      >
        {accepted.map((employee) => (
          <Avatar employee={employee} small key={employee.id} />
        ))}
        {[...pending, ...confirmed].map((employee) => (
          <span className="seat-pending" key={employee.id}>
            <Avatar employee={employee} small />
          </span>
        ))}
        {Array.from({ length: openSeats }).map((_, index) => (
          <div className="avatar avatar-small empty-avatar" key={index}>
            +
          </div>
        ))}
      </div>
      <div className="decision-note">
        <Icon name="bell" />
        <p>
          <strong>What happens next?</strong>
          <span>
            {sent
              ? "Invited employees accept or decline from My Assignments. You’ll get a notification when they respond."
              : "Confirmed employees receive an assignment request, and their managers are notified."}
          </span>
        </p>
      </div>
      <button
        className="button primary full"
        disabled={!confirmed.length || sending}
        aria-busy={sending}
        onClick={onFinalize}
      >
        {sending ? (
          "Sending…"
        ) : (
          <>
            Finalize {confirmed.length || ""} assignment
            {confirmed.length === 1 ? "" : "s"}
          </>
        )}
      </button>
      <SoonButton className="button text-only full">
        Save and finish later
      </SoonButton>
    </aside>
  );
}
