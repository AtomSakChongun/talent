"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { SoonButton } from "@/components/ui/soon-button";
import { Tag } from "@/components/ui/tag";
import { usePagination } from "@/hooks/use-pagination";
import { useAssignments } from "@/stores/assignments-store";
import { useRole } from "@/stores/role-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import type { Employee } from "@/types/models";
import { ProfilePanel } from "./profile-panel";

const ANY_LOAD = 99;

export function TalentProfiles({
  employees: baseEmployees,
}: {
  employees: Employee[];
}) {
  const { role } = useRole();
  const employees = useSkilledEmployees(baseEmployees);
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
        title="Talent profiles"
        description="Find the right people, understand their strengths, and support their growth."
        action={
          role === "Manager" && (
            <SoonButton className="button primary">
              <Icon name="plus" />
              Add employee
            </SoonButton>
          )
        }
      />
      <div className="toolbar card">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people, roles, or skills..."
          />
        </label>
        <SoonButton>
          <Icon name="filter" />
          Filters
        </SoonButton>
        <Select
          label="Current projects"
          value={maxProjects}
          onChange={setMaxProjects}
          options={[
            { value: ANY_LOAD, label: "Everyone" },
            { value: 0, label: "Free for new work" },
            { value: 1, label: "On 1 project or fewer" },
          ]}
        />
        <span className="toolbar-count">{filtered.length} employees</span>
      </div>
      <div className="talent-layout">
        <section className="card table-card">
          <div className="talent-table">
            <div className="table-head">
              <span>Employee</span>
              <span>Core skills</span>
              <span>Experience</span>
              <span>Current projects</span>
              <span />
            </div>
            {pager.pageItems.map((employee) => (
              <button
                className={`table-row ${
                  selected?.id === employee.id ? "selected" : ""
                }`}
                key={employee.id}
                onClick={() => setSelected(employee)}
                aria-pressed={selected?.id === employee.id}
              >
                <div className="employee-cell">
                  <Avatar employee={employee} />
                  <div>
                    <strong>{employee.name}</strong>
                    <span>{employee.role}</span>
                  </div>
                </div>
                <div className="tags">
                  {employee.skills.slice(0, 2).map((skill) => (
                    <Tag key={skill}>{skill}</Tag>
                  ))}
                  <Tag muted>+{employee.skills.length - 2}</Tag>
                </div>
                <div>
                  <strong>{employee.experience} years</strong>
                  <span className="cell-sub">{employee.level}</span>
                </div>
                <div className="availability-cell">
                  {(() => {
                    const current = activeProjectsOf(employee.id);
                    return (
                      <>
                        <strong>
                          {current.length
                            ? `${current.length} ${current.length === 1 ? "project" : "projects"}`
                            : "Free"}
                        </strong>
                        <span>
                          {current.length
                            ? current.map((project) => project.name).join(", ")
                            : "Not on a project"}
                        </span>
                      </>
                    );
                  })()}
                </div>
                <Icon name="chevron" size={17} />
              </button>
            ))}
          </div>
          <Pagination
            {...pager}
            noun="employees"
            onPageChange={pager.setPage}
            onPageSizeChange={pager.setPageSize}
          />
        </section>
        <ProfilePanel employee={selected} onClose={() => setSelected(null)} />
      </div>
    </>
  );
}
