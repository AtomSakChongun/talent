import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import type { Employee, Project } from "@/types/models";
import { jobTitleOf } from "@/utils/job-title";

// Read-only team view: who has joined and who was asked, or the final team
// once the project has ended.
export function ProjectTeam({
  project,
  teamKnown,
  accepted,
  pending,
}: {
  project: Project;
  /** False when the viewer only receives their own assignments. */
  teamKnown: boolean;
  accepted: Employee[];
  pending: Employee[];
}) {
  const ended = project.status === "Completed";
  // After a project ends its accepted count is zero, so the final team is
  // counted from completed assignments.
  const summary = ended
    ? teamKnown
      ? `${accepted.length} ${accepted.length === 1 ? "person" : "people"} worked on this project`
      : "Only team leads and managers see the full team."
    : `${teamKnown ? accepted.length : project.acceptedCount} of ${project.teamSize} seats filled`;
  const members = [
    ...accepted.map((employee) => ({ employee, status: "Accepted" as const })),
    ...pending.map((employee) => ({ employee, status: "Pending" as const })),
  ];

  return (
    <aside className="card decision-panel">
      <h2>{ended && teamKnown ? "Final team" : "Team"}</h2>
      <p>
        {summary}
      </p>
      {members.length ? (
        <ul className="team-list">
          {members.map(({ employee, status }) => (
            <li key={employee.id}>
              <Avatar employee={employee} small />
              <div>
                <strong>{employee.name}</strong>
                <span>{jobTitleOf(employee.role)}</span>
              </div>
              <span className={`decision-status ${status.toLowerCase()}`}>
                <Icon
                  name={status === "Accepted" ? "check" : "clock"}
                  size={12}
                />
                {status === "Accepted"
                  ? ended
                    ? "Completed"
                    : "Joined"
                  : "Invited"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="team-empty">
          {!teamKnown
            ? "You aren’t on this team."
            : ended
            ? "No one was on the team when it ended."
            : "No one has joined this project yet."}
        </p>
      )}
    </aside>
  );
}
