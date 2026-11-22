import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import type { Employee, Project } from "@/types/models";
import { jobTitleOf } from "@/utils/job-title";

// Read-only team view: who has joined and who was asked, or the final team
// once the project has ended.
export function ProjectTeam({
  project,
  accepted,
  pending,
}: {
  project: Project;
  accepted: Employee[];
  pending: Employee[];
}) {
  const ended = project.status === "Completed";
  const members = [
    ...accepted.map((employee) => ({ employee, status: "Accepted" as const })),
    ...pending.map((employee) => ({ employee, status: "Pending" as const })),
  ];

  return (
    <aside className="card decision-panel">
      <h2>{ended ? "Final team" : "Team"}</h2>
      <p>
        {ended
          ? `${accepted.length} ${accepted.length === 1 ? "person" : "people"} worked on this project`
          : `${accepted.length} of ${project.teamSize} seats filled`}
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
          {ended
            ? "No one was on the team when it ended."
            : "No one has joined this project yet."}
        </p>
      )}
    </aside>
  );
}
