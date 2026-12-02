"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import type { Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

export function ProjectList({
  projects,
  onSelect,
}: {
  projects: Project[];
  onSelect: (id: number) => void;
}) {
  const { t, locale } = useLocale();
  const pager = usePagination(projects);

  return (
    <div className="project-list">
      {pager.pageItems.map((project) => (
        <Link
          className="card project-card"
          key={project.id}
          href={paths.project(project.id)}
          onClick={() => onSelect(project.id)}
        >
          <div className="project-icon">
            <Icon name="briefcase" />
          </div>
          <div className="project-info">
            <div>
              <h2>{project.name}</h2>
              <span className={`status ${project.status.toLowerCase()}`}>
                {t(`status.${project.status}`)}
              </span>
            </div>
            <p>
              {project.client} · {project.role}
            </p>
            <div className="tags">
              {project.skills.map((skill) => (
                <Tag key={skill}>{skill}</Tag>
              ))}
            </div>
          </div>
          <div className="project-meta">
            <span>
              <Icon name="users" />
              {t(
                project.teamSize === 1
                  ? "common.people.one"
                  : "common.people.other",
                { count: project.teamSize },
              )}
            </span>
            {project.endedAt && (
              <span>
                <Icon name="calendar" />
                {t("common.ended", {
                  date: formatDate(project.endedAt, locale),
                })}
              </span>
            )}
          </div>
          <Icon name="chevron" />
        </Link>
      ))}
      <div className="card pagination-card">
        <Pagination
          {...pager}
          noun={t("common.projectsNoun")}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      </div>
    </div>
  );
}
