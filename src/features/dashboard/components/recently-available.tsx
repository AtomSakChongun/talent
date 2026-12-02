"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { paths } from "@/config/paths";
import type { Employee } from "@/types/models";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

export function RecentlyAvailable({
  people,
}: {
  people: { employee: Employee; projectCount: number }[];
}) {
  const { t } = useLocale();
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>{t("dashboard.free")}</h2>
          <p>{t("available.lede")}</p>
        </div>
      </div>
      <div className="people-list">
        {people.map(({ employee, projectCount }) => (
          <Link
            className="person-row"
            key={employee.id}
            href={paths.employee(employee.id)}
          >
            <Avatar employee={employee} small />
            <div>
              <strong>{employee.name}</strong>
              <span>{jobTitleOf(employee.role)}</span>
            </div>
            <div className="availability">
              <b>{projectCount ? projectCount : t("available.free")}</b>
              <span>
                {projectCount
                  ? t(
                      projectCount === 1
                        ? "common.projects.one"
                        : "common.projects.other",
                    )
                  : t("available.none")}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
