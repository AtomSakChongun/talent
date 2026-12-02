"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import type { Employee, Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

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
  const { t, locale } = useLocale();
  // Employees don't receive teammates' assignments, so count from the project.
  const open = Math.max(0, project.teamSize - project.acceptedCount);
  const others = Math.max(0, project.acceptedCount - 1);
  const firstNames = teammates.map((person) => person.firstName);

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
          {open
            ? t(open === 1 ? "current.seats.one" : "current.seats.other", {
                count: open,
              })
            : t("current.complete")}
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
              ? t("current.with", {
                  names: new Intl.ListFormat(locale, {
                    type: "conjunction",
                  }).format(firstNames),
                })
              : others
                ? t(
                    others === 1
                      ? "current.withOthers.one"
                      : "current.withOthers.other",
                    { count: others },
                  )
                : t("current.justYou")}
          </span>
        </div>
        <span className="current-project-date">
          <Icon name="calendar" size={14} />
          {t("current.joined", { date: formatDate(joinedAt, locale) })}
        </span>
        <Icon name="chevron" size={16} />
      </div>
    </Link>
  );
}
