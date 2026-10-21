import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import type { Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";

export function RecentlyCompleted({
  projects,
}: {
  projects: { project: Project; members: number }[];
}) {
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Recently completed</h2>
          <p>Projects a lead has ended</p>
        </div>
      </div>
      {projects.length ? (
        <div className="attention-list">
          {projects.map(({ project, members }) => (
            <Link
              className="attention-row"
              key={project.id}
              href={paths.project(project.id)}
            >
              <span className="priority-dot done" aria-hidden="true" />
              <div>
                <strong>{project.name}</strong>
                <span>
                  {members} {members === 1 ? "person" : "people"} ·{" "}
                  {project.client}
                </span>
              </div>
              <small>
                {project.endedAt ? `Ended ${formatDate(project.endedAt)}` : ""}
              </small>
              <Icon name="chevron" size={16} />
            </Link>
          ))}
        </div>
      ) : (
        <p className="attention-empty">No projects have ended yet.</p>
      )}
    </section>
  );
}
