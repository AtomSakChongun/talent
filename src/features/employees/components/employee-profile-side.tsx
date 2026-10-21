import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { useSkills } from "@/stores/skills-store";
import type { Employee, Project } from "@/types/models";

export function EmployeeProfileSide({
  employee,
  currentProjects,
}: {
  employee: Employee;
  currentProjects: Project[];
}) {
  const { skillsOf } = useSkills();
  const goalSkills = skillsOf(employee.id).filter((skill) => skill.goal);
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
        <h2>Development goal</h2>
        <blockquote>{employee.goal}</blockquote>
        <div className="goal-skills">
          <span>Skills being developed</span>
          {goalSkills.length ? (
            <div className="tags">
              {goalSkills.map((skill) => (
                <Tag key={skill.name}>{skill.name}</Tag>
              ))}
            </div>
          ) : (
            <p className="team-empty">None marked yet.</p>
          )}
        </div>
        <Link className="text-button" href={paths.employeeSkills(employee.id)}>
          Manage skills <Icon name="arrow" size={14} />
        </Link>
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
