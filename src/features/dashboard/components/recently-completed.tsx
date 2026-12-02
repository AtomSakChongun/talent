"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import type { Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

export function RecentlyCompleted({
  projects,
}: {
  projects: { project: Project; members: number }[];
}) {
  const { t, locale } = useLocale();
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>{t("completed.title")}</h2>
          <p>{t("completed.lede")}</p>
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
                  {t(
                    members === 1 ? "common.people.one" : "common.people.other",
                    { count: members },
                  )}{" "}
                  · {project.client}
                </span>
              </div>
              <small>
                {project.endedAt
                  ? t("common.ended", {
                      date: formatDate(project.endedAt, locale),
                    })
                  : ""}
              </small>
              <Icon name="chevron" size={16} />
            </Link>
          ))}
        </div>
      ) : (
        <p className="attention-empty">{t("completed.empty")}</p>
      )}
    </section>
  );
}
