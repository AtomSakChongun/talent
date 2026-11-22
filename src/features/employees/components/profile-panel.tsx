import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import type { Employee } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { jobTitleOf } from "@/utils/job-title";

export function ProfilePanel({
  employee,
  onClose,
}: {
  employee: Employee | null;
  onClose: () => void;
}) {
  const { activeProjectsOf, historyOf } = useAssignments();
  const current = employee ? activeProjectsOf(employee.id) : [];
  // Current projects first, then the most recently ended.
  const recent = employee
    ? [
        ...current.map((project) => ({ project, endedAt: "" })),
        ...historyOf(employee.id),
      ].slice(0, 3)
    : [];
  return (
    <aside className={`card profile-panel ${employee ? "open" : ""}`}>
      {employee ? (
        <>
          <button
            className="panel-close"
            onClick={onClose}
            aria-label="Close profile"
          >
            <Icon name="close" />
          </button>
          <div className="profile-top">
            <Avatar employee={employee} />
            <div>
              <h2>{employee.name}</h2>
              <p>{jobTitleOf(employee.role)}</p>
            </div>
          </div>
          <div className="profile-stat-row">
            <div>
              <span>Experience</span>
              <strong>{employee.experience} years</strong>
            </div>
            <div>
              <span>Current projects</span>
              <strong className="green-text">{current.length || "Free"}</strong>
            </div>
          </div>
          <div className="profile-section">
            <h3>Skills</h3>
            <div className="tags">
              {employee.skills.map((skill) => (
                <Tag key={skill}>{skill}</Tag>
              ))}
            </div>
          </div>
          <div className="profile-section">
            <h3>Recent projects</h3>
            {recent.length ? (
              recent.map(({ project, endedAt }) => (
                <div className="history-item" key={project.id}>
                  <span className="history-icon">
                    <Icon name="briefcase" size={15} />
                  </span>
                  <div>
                    <strong>{project.name}</strong>
                    <small>
                      {endedAt ? `Ended ${formatDate(endedAt)}` : "In progress"}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <p className="team-empty">No projects yet.</p>
            )}
          </div>
          <div className="goal-box">
            <span>
              <Icon name="target" size={17} />
            </span>
            <p>{employee.goal}</p>
          </div>
          <Link
            className="button primary full"
            href={paths.employee(employee.id)}
          >
            View full profile
            <Icon name="arrow" size={15} />
          </Link>
        </>
      ) : (
        <div className="empty-profile">
          <div className="empty-icon">
            <Icon name="users" size={24} />
          </div>
          <h2>Select an employee</h2>
          <p>
            Choose someone from the list to view their skills, history, and
            development goals.
          </p>
        </div>
      )}
    </aside>
  );
}
