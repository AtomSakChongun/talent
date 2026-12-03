"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Icon } from "@/components/ui/icon";
import { SkillLevelMeter } from "@/components/ui/skill-level";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import { useEmployees } from "@/stores/employees-store";
import { useSkills } from "@/stores/skills-store";
import { useRole } from "@/stores/role-store";
import { formatDate } from "@/utils/format-date";
import { EmployeeNotFound } from "./employee-not-found";
import { EmployeeProfileSide } from "./employee-profile-side";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

export function EmployeeProfile({
  employeeId,
  editAction,
}: {
  employeeId: number;
  editAction?: ReactNode;
}) {
  const { t, locale } = useLocale();
  const { role } = useRole();
  const { employeeById, notice, clearNotice } = useEmployees();
  const employee = employeeById(employeeId);
  const { activeProjectsOf, historyOf } = useAssignments();
  const { skillsOf } = useSkills();
  const isEmployee = role === "Employee";
  if (!employee) return <EmployeeNotFound />;
  const lead =
    employee.teamLeadId === null
      ? undefined
      : employeeById(employee.teamLeadId);
  const currentProjects = activeProjectsOf(employee.id);
  const history = historyOf(employee.id);
  const skills = skillsOf(employee.id);
  const verified = skills.filter((skill) => skill.verified).length;
  const advanced = skills.filter(
    (skill) => skill.level === "Advanced" || skill.level === "Expert",
  ).length;

  return (
    <>
      {!isEmployee && (
        <BackLink href={paths.talent} label={t("common.backToTalent")} />
      )}
      <section className="card employee-hero">
        <div className="employee-identity">
          <div className={`profile-avatar avatar-${employee.color}`}>
            {employee.initials}
            <span />
          </div>
          <div>
            <div className="profile-name-line">
              <h1>{employee.name}</h1>
              <span
                className={`status ${currentProjects.length ? "staffed" : "matching"}`}
              >
                {currentProjects.length
                  ? t(
                      currentProjects.length === 1
                        ? "profile.onProjects.one"
                        : "profile.onProjects.other",
                      { count: currentProjects.length },
                    )
                  : t("available.free")}
              </span>
            </div>
            <p>{jobTitleOf(employee.role)}</p>
            <div className="employee-meta">
              <span>
                <Icon name="briefcase" size={14} />
                Engineering
              </span>
              <span>
                <Icon name="clock" size={14} />
                {t("profile.yearsExperience", { count: employee.experience })}
              </span>
              <span>
                <Icon name="users" size={14} />
                {employee.accessRole === "Manager"
                  ? t("profile.managerOversees")
                  : lead?.id === employee.id
                    ? t("profile.leadsOwnTeam")
                    : t("profile.reportsTo", {
                        name: lead?.name ?? t("profile.noOne"),
                      })}
              </span>
            </div>
          </div>
        </div>
        <div className="profile-hero-actions">
          {editAction}
          <Link
            className="button secondary"
            href={paths.employeeResume(employee.id)}
          >
            <Icon name="download" size={15} />
            {t("resume.open")}
          </Link>
          <Link
            className="button primary"
            href={isEmployee ? paths.myAssignments : paths.matching}
          >
            {isEmployee
              ? t("profile.viewOpportunities")
              : t("profile.findProjects")}
          </Link>
        </div>
      </section>

      <div className="employee-profile-grid">
        <div className="employee-profile-main">
          <section className="profile-metrics">
            <div className="card profile-metric">
              <span className="metric-symbol green">
                <Icon name="trend" />
              </span>
              <div>
                <small>{t("common.currentProjects")}</small>
                <strong>{currentProjects.length}</strong>
                <p>
                  {currentProjects.length
                    ? t("common.inProgress")
                    : t("common.freeForWork")}
                </p>
              </div>
            </div>
            <div className="card profile-metric">
              <span className="metric-symbol blue">
                <Icon name="briefcase" />
              </span>
              <div>
                <small>{t("profile.projectsCompleted")}</small>
                <strong>{history.length}</strong>
                <p>
                  {history[0]
                    ? t("profile.latest", { name: history[0].project.name })
                    : t("profile.noneYet")}
                </p>
              </div>
            </div>
            <div className="card profile-metric">
              <span className="metric-symbol violet">
                <Icon name="target" />
              </span>
              <div>
                <small>{t("profile.skillsVerified")}</small>
                <strong>{verified}</strong>
                <p>
                  {t("profile.advancedOf", {
                    count: advanced,
                    total: skills.length,
                  })}
                </p>
              </div>
            </div>
          </section>

          <section className="card profile-content-card">
            <div className="section-head">
              <div>
                <h2>{t("profile.expertise")}</h2>
                <p>{t("profile.expertiseLede")}</p>
              </div>
              <Link
                className="text-button"
                href={paths.employeeSkills(employee.id)}
              >
                {t("common.manageSkills")} <Icon name="arrow" size={14} />
              </Link>
            </div>
            <div className="expertise-list">
              {skills.map((skill) => (
                <div className="expertise-row" key={skill.name}>
                  <div>
                    <strong>{skill.name}</strong>
                    <span>{skill.category}</span>
                  </div>
                  <SkillLevelMeter level={skill.level} />
                  <div className="expertise-level">
                    <b>{skill.level}</b>
                    {skill.verified ? (
                      <span className="verified-label">
                        <Icon name="check" size={11} />
                        {t("common.verified")}
                      </span>
                    ) : (
                      <span className="unverified-label">
                        {t("common.notVerified")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card profile-content-card">
            <div className="section-head">
              <div>
                <h2>{t("profile.history")}</h2>
                <p>{t("profile.historyLede", { name: employee.firstName })}</p>
              </div>
              <span className="history-total">
                {t("profile.completedCount", { count: history.length })}
              </span>
            </div>
            {history.length ? (
              <div className="project-history-list">
                {history.map(({ project, joinedAt, endedAt }) => (
                  <Link
                    className="project-history-row"
                    key={project.id}
                    href={paths.project(project.id)}
                  >
                    <span className="timeline-mark">
                      <Icon name="check" size={13} />
                    </span>
                    <div className="project-history-copy">
                      <div>
                        <strong>{project.name}</strong>
                        <span className="status staffed">
                          {t("status.Completed")}
                        </span>
                      </div>
                      <p>
                        {project.client} · {project.role}
                      </p>
                      <small>
                        <Icon name="calendar" size={13} />
                        {t("profile.joinedEnded", {
                          joined: formatDate(joinedAt, locale),
                          ended: formatDate(endedAt, locale),
                        })}
                      </small>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="section-empty">{t("profile.historyEmpty")}</p>
            )}
          </section>
        </div>

        <EmployeeProfileSide
          employee={employee}
          currentProjects={currentProjects}
        />
      </div>
      <Toast
        message={notice?.employeeId === employee.id ? notice.text : null}
        tone={notice?.tone}
        onDismiss={clearNotice}
      />
    </>
  );
}
