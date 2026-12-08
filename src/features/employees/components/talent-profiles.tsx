"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useAssignments } from "@/stores/assignments-store";
import { useEmployees } from "@/stores/employees-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import type { Employee } from "@/types/models";
import { ProfilePanel } from "./profile-panel";
import { jobTitleOf } from "@/utils/job-title";
import { useLocale } from "@/stores/locale-store";

const ANY_LOAD = 99;

export function TalentProfiles({ canAdd }: { canAdd: boolean }) {
  const { t } = useLocale();
  const router = useRouter();
  const employees = useSkilledEmployees(useEmployees().employees);
  const { activeProjectsOf } = useAssignments();
  const [query, setQuery] = useState("");
  const [maxProjects, setMaxProjects] = useState(ANY_LOAD);
  const [selected, setSelected] = useState<Employee | null>(null);
  const filtered = employees.filter(
    (employee) =>
      activeProjectsOf(employee.id).length <= maxProjects &&
      `${employee.name} ${employee.role} ${employee.skills.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const pager = usePagination(filtered);

  return (
    <>
      <PageHeader
        title={t("talent.title")}
        description={t("talent.lede")}
        action={
          canAdd && (
            <Link className="button primary" href={paths.newEmployee}>
              <Icon name="plus" />
              {t("addEmployee.title")}
            </Link>
          )
        }
      />
      <div className="toolbar card">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("talent.search")}
          />
        </label>
        <Select
          label={t("common.currentProjects")}
          value={maxProjects}
          onChange={setMaxProjects}
          options={[
            { value: ANY_LOAD, label: t("talent.everyone") },
            { value: 0, label: t("common.freeForWork") },
            { value: 1, label: t("talent.oneOrFewer") },
          ]}
        />
        <span className="toolbar-count">
          {t("common.employeesCount", { count: filtered.length })}
        </span>
      </div>
      <div className="talent-layout">
        <section className="card table-card">
          <div className="talent-table">
            <div className="table-head">
              <span>{t("common.employee")}</span>
              <span>{t("talent.coreSkills")}</span>
              <span>{t("common.experience")}</span>
              <span>{t("common.currentProjects")}</span>
              <span />
            </div>
            {pager.pageItems.map((employee) => (
              <div className="table-row-wrap" key={employee.id}>
                <button
                  className={`table-row ${
                    selected?.id === employee.id ? "selected" : ""
                  }`}
                  // Click previews in the side panel; double-click opens the profile.
                  onClick={() => setSelected(employee)}
                  onDoubleClick={() => router.push(paths.employee(employee.id))}
                  aria-pressed={selected?.id === employee.id}
                >
                  <div className="employee-cell">
                    <Avatar employee={employee} />
                    <div>
                      <strong>{employee.name}</strong>
                      <span>{jobTitleOf(employee.role)}</span>
                    </div>
                  </div>
                  <div className="tags">
                    {employee.skills.length === 0 && (
                      <span className="cell-sub">{t("talent.noSkills")}</span>
                    )}
                    {employee.skills.slice(0, 2).map((skill) => (
                      <Tag key={skill}>{skill}</Tag>
                    ))}
                    {employee.skills.length > 2 && (
                      <Tag muted>+{employee.skills.length - 2}</Tag>
                    )}
                  </div>
                  <div>
                    <strong>
                      {t(
                        employee.experience === 1
                          ? "common.year"
                          : "common.years",
                        {
                          count: employee.experience,
                        },
                      )}
                    </strong>
                    <span className="cell-sub">{employee.level}</span>
                  </div>
                  <div className="availability-cell">
                    {(() => {
                      const current = activeProjectsOf(employee.id);
                      return (
                        <>
                          <strong>
                            {current.length
                              ? t(
                                  current.length === 1
                                    ? "common.projectCount.one"
                                    : "common.projectCount.other",
                                  { count: current.length },
                                )
                              : t("available.free")}
                          </strong>
                          <span>
                            {current.length
                              ? current
                                  .map((project) => project.name)
                                  .join(", ")
                              : t("common.notOnProject")}
                          </span>
                        </>
                      );
                    })()}
                  </div>
                  {/* Room for the profile link, which can't sit inside a button. */}
                  <span aria-hidden="true" />
                </button>
                <Link
                  className="row-open"
                  href={paths.employee(employee.id)}
                  aria-label={t("talent.openProfile", { name: employee.name })}
                  title={t("talent.openProfile", { name: employee.name })}
                >
                  <Icon name="chevron" size={17} />
                </Link>
              </div>
            ))}
          </div>
          <Pagination
            {...pager}
            noun={t("common.employees")}
            onPageChange={pager.setPage}
            onPageSizeChange={pager.setPageSize}
          />
        </section>
        <ProfilePanel employee={selected} onClose={() => setSelected(null)} />
      </div>
    </>
  );
}
