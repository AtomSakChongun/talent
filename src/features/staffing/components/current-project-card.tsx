import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import type { Employee, Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";

// A project the employee is on right now, with who they work alongside.
export function CurrentProjectCard({
  project,
  joinedAt,
  teammates,
}: {
  project: Project;
  joinedAt: string;
  teammates: Employee[];
}) {
  // Employees don't receive teammates' assignments, so count from the project.
  const open = Math.max(0, project.teamSize - project.acceptedCount);
  const others = Math.max(0, project.acceptedCount - 1);
  const firstNames = teammates.map((person) => person.name.split(" ")[0]);

  return (
    <Link
      className="card current-project-card"
      href={paths.project(project.id)}
    >
      <div className="current-project-head">
        <span className="project-icon">
          <Icon name="briefcase" />
        </span>
        <div>
          <h3>{project.name}</h3>
          <p>
            {project.client} · {project.role}
          </p>
        </div>
        <span className={`status ${open ? "matching" : "staffed"}`}>
          {open ? `${open} seat${open === 1 ? "" : "s"} open` : "Team complete"}
        </span>
      </div>
      <div className="tags">
        {project.skills.map((skill) => (
          <Tag key={skill}>{skill}</Tag>
        ))}
      </div>
      <div className="current-project-foot">
        <div className="current-project-team">
          {teammates.length > 0 && (
            <span className="team-stack" aria-hidden="true">
              {teammates.slice(0, 4).map((person) => (
                <Avatar employee={person} small key={person.id} />
              ))}
            </span>
          )}
          <span>
            {teammates.length
              ? `With ${new Intl.ListFormat("en", { type: "conjunction" }).format(firstNames)}`
              : others
                ? `With ${others} ${others === 1 ? "other person" : "other people"}`
                : "Just you so far"}
          </span>
        </div>
        <span className="current-project-date">
          <Icon name="calendar" size={14} />
          Joined {formatDate(joinedAt)}
        </span>
        <Icon name="chevron" size={16} />
      </div>
    </Link>
  );
}
