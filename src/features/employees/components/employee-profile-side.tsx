"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { useSkills } from "@/stores/skills-store";
import type { Employee, Project } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

export function EmployeeProfileSide({
  employee,
  currentProjects,
}: {
  employee: Employee;
  currentProjects: Project[];
}) {
  const { t } = useLocale();
  const { skillsOf } = useSkills();
  const goalSkills = skillsOf(employee.id).filter((skill) => skill.goal);

  return (
    <aside className="employee-profile-side">
      <section className="card workload-card">
        <div className="section-head">
          <div>
            <h2>{t("common.currentProjects")}</h2>
            <p>{t("profileSide.workingOn", { name: employee.firstName })}</p>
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
          <p className="team-empty">{t("profileSide.free")}</p>
        )}
      </section>

      <section className="card development-card">
        <h2>{t("profileSide.goal")}</h2>
        <blockquote>{employee.goal}</blockquote>
        <div className="goal-skills">
          <span>{t("profileSide.goalSkills")}</span>
          {goalSkills.length ? (
            <div className="tags">
              {goalSkills.map((skill) => (
                <Tag key={skill.name}>{skill.name}</Tag>
              ))}
            </div>
          ) : (
            <p className="team-empty">{t("profileSide.noneMarked")}</p>
          )}
        </div>
        <Link className="text-button" href={paths.employeeSkills(employee.id)}>
          {t("common.manageSkills")} <Icon name="arrow" size={14} />
        </Link>
      </section>

      <section className="card contact-card">
        <h2>{t("profileSide.details")}</h2>
        <div>
          <span>{t("profileSide.employeeId")}</span>
          <strong>{employee.employeeCode || t("common.notSet")}</strong>
        </div>
        <div>
          <span>{t("profileSide.employment")}</span>
          <strong>{employee.employment || t("common.notSet")}</strong>
        </div>
      </section>
    </aside>
  );
}
