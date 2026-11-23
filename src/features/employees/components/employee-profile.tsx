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

export function EmployeeProfile({
  employeeId,
  editAction,
}: {
  employeeId: number;
  editAction?: ReactNode;
}) {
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
        <BackLink href={paths.talent} label="Back to talent profiles" />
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
                  ? `On ${currentProjects.length} ${currentProjects.length === 1 ? "project" : "projects"}`
                  : "Free"}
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
                {employee.experience} years experience
              </span>
              <span>
                <Icon name="users" size={14} />
                {employee.accessRole === "Manager"
                  ? "Manager · oversees every team"
                  : lead?.id === employee.id
                    ? "Leads their own team"
                    : `Reports to ${lead?.name ?? "no one yet"}`}
              </span>
            </div>
          </div>
        </div>
        <div className="profile-hero-actions">
          {editAction}
          <Link
            className="button primary"
            href={isEmployee ? paths.myAssignments : paths.matching}
          >
            {isEmployee
              ? "View project opportunities"
              : "Find matching projects"}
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
                <small>Current projects</small>
                <strong>{currentProjects.length}</strong>
                <p>
                  {currentProjects.length ? "In progress" : "Free for new work"}
                </p>
              </div>
            </div>
            <div className="card profile-metric">
              <span className="metric-symbol blue">
                <Icon name="briefcase" />
              </span>
              <div>
                <small>Projects completed</small>
                <strong>{history.length}</strong>
                <p>
                  {history[0]
                    ? `Latest: ${history[0].project.name}`
                    : "None yet"}
                </p>
              </div>
            </div>
            <div className="card profile-metric">
              <span className="metric-symbol violet">
                <Icon name="target" />
              </span>
              <div>
                <small>Skills verified</small>
                <strong>{verified}</strong>
                <p>
                  {advanced} of {skills.length} advanced or higher
                </p>
              </div>
            </div>
          </section>

          <section className="card profile-content-card">
            <div className="section-head">
              <div>
                <h2>Skills & expertise</h2>
                <p>Proficiency levels, and which ones a lead has verified</p>
              </div>
              <Link
                className="text-button"
                href={paths.employeeSkills(employee.id)}
              >
                Manage skills <Icon name="arrow" size={14} />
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
                        Verified
                      </span>
                    ) : (
                      <span className="unverified-label">Not verified</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card profile-content-card">
            <div className="section-head">
              <div>
                <h2>Project history</h2>
                <p>
                  Projects {employee.name.split(" ")[0]} worked on until a lead
                  ended them
                </p>
              </div>
              <span className="history-total">{history.length} completed</span>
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
                        <span className="status staffed">Completed</span>
                      </div>
                      <p>
                        {project.client} · {project.role}
                      </p>
                      <small>
                        <Icon name="calendar" size={13} />
                        Joined {formatDate(joinedAt)} · Ended{" "}
                        {formatDate(endedAt)}
                      </small>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="section-empty">
                No completed projects yet. Projects appear here once a team lead
                ends them.
              </p>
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
