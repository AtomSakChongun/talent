"use client";

import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import type { Employee, Project } from "@/types/models";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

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
  const { t } = useLocale();
  const ended = project.status === "Completed";
  // After a project ends its accepted count is zero, so the final team is
  // counted from completed assignments.
  const summary = ended
    ? teamKnown
      ? t(accepted.length === 1 ? "team.worked.one" : "team.worked.other", {
          count: accepted.length,
        })
      : t("team.leadsOnly")
    : t("decision.seats", {
        count: teamKnown ? accepted.length : project.acceptedCount,
        total: project.teamSize,
      });
  const members = [
    ...accepted.map((employee) => ({ employee, status: "Accepted" as const })),
    ...pending.map((employee) => ({ employee, status: "Pending" as const })),
  ];

  return (
    <aside className="card decision-panel">
      <h2>{ended && teamKnown ? t("team.final") : t("invite.team")}</h2>
      <p>{summary}</p>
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
                    ? t("sent.Completed")
                    : t("sent.Accepted")
                  : t("team.invited")}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="team-empty">
          {!teamKnown
            ? t("team.notOn")
            : ended
              ? t("team.noneEnded")
              : t("team.noneYet")}
        </p>
      )}
    </aside>
  );
}
