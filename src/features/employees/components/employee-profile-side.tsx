import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { SoonButton } from "@/components/ui/soon-button";
import { paths } from "@/config/paths";
import type { Employee, Project } from "@/types/models";

export function EmployeeProfileSide({
  employee,
  currentProjects,
}: {
  employee: Employee;
  currentProjects: Project[];
}) {
  const isOdd = employee.id % 2 === 1;

  return (
    <aside className="employee-profile-side">
      <section className="card workload-card">
        <div className="section-head">
          <div>
            <h2>Current projects</h2>
            <p>What {employee.name.split(" ")[0]} is working on now</p>
          </div>
          <strong>{currentProjects.length}</strong>
        </div>
        {currentProjects.length ? (
          <ul className="current-project-list">
            {currentProjects.map((project) => (
              <li key={project.id}>
                <Link href={paths.project(project.id)}>
                  <span className="history-icon">
                    <Icon name="briefcase" size={15} />
                  </span>
                  <span>
                    <strong>{project.name}</strong>
                    <small>{project.client}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="team-empty">Free for new work.</p>
        )}
      </section>

      <section className="card development-card">
        <div className="development-title">
          <span>
            <Icon name="target" />
          </span>
          <div>
            <h2>Development goal</h2>
            <p>Updated 2 weeks ago</p>
          </div>
        </div>
        <blockquote>{employee.goal}</blockquote>
        <div className="goal-progress">
          <div>
            <span>Progress</span>
            <strong>65%</strong>
          </div>
          <Progress value={65} />
        </div>
        <SoonButton className="text-button">View development plan</SoonButton>
      </section>

      <section className="card contact-card">
        <h2>Employee details</h2>
        <div>
          <span>Employee ID</span>
          <strong>TM-{String(employee.id).padStart(4, "0")}</strong>
        </div>
        <div>
          <span>Location</span>
          <strong>{isOdd ? "Singapore" : "London, UK"}</strong>
        </div>
        <div>
          <span>Employment</span>
          <strong>Full-time</strong>
        </div>
        <div>
          <span>Joined</span>
          <strong>{isOdd ? "March 2021" : "August 2022"}</strong>
        </div>
      </section>
    </aside>
  );
}
