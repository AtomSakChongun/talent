"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import type { Employee } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

export function ProfilePanel({
  employee,
  onClose,
}: {
  employee: Employee | null;
  onClose: () => void;
}) {
  const { t, locale } = useLocale();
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
            aria-label={t("panel.close")}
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
              <span>{t("common.experience")}</span>
              <strong>
                {t(employee.experience === 1 ? "common.year" : "common.years", {
                  count: employee.experience,
                })}
              </strong>
            </div>
            <div>
              <span>{t("common.currentProjects")}</span>
              <strong className={current.length ? undefined : "green-text"}>
                {current.length
                  ? t(
                      current.length === 1
                        ? "common.projectCount.one"
                        : "common.projectCount.other",
                      { count: current.length },
                    )
                  : t("available.free")}
              </strong>
            </div>
          </div>
          <div className="profile-section">
            <h3>{t("common.skills")}</h3>
            {employee.skills.length ? (
              <div className="tags">
                {employee.skills.map((skill) => (
                  <Tag key={skill}>{skill}</Tag>
                ))}
              </div>
            ) : (
              <p className="team-empty">{t("talent.noSkills")}</p>
            )}
          </div>
          <div className="profile-section">
            <h3>{t("panel.recent")}</h3>
            {recent.length ? (
              recent.map(({ project, endedAt }) => (
                <div className="history-item" key={project.id}>
                  <span className="history-icon">
                    <Icon name="briefcase" size={15} />
                  </span>
                  <div>
                    <strong>{project.name}</strong>
                    <small>
                      {endedAt
                        ? t("common.ended", {
                            date: formatDate(endedAt, locale),
                          })
                        : t("common.inProgress")}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <p className="team-empty">{t("panel.noProjects")}</p>
            )}
          </div>
          {employee.goal?.trim() && (
            <div className="profile-section">
              <h3>{t("profileSide.goal")}</h3>
              <div className="goal-box">
                <span>
                  <Icon name="target" size={17} />
                </span>
                <p>{employee.goal}</p>
              </div>
            </div>
          )}
          <Link
            className="button primary full"
            href={paths.employee(employee.id)}
          >
            {t("panel.viewFull")}
            <Icon name="arrow" size={15} />
          </Link>
        </>
      ) : (
        <div className="empty-profile">
          <div className="empty-icon">
            <Icon name="users" size={24} />
          </div>
          <h2>{t("panel.selectTitle")}</h2>
          <p>{t("panel.selectBody")}</p>
        </div>
      )}
    </aside>
  );
}
