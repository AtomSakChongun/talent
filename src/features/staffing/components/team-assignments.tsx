"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { ProjectChips } from "@/components/ui/project-chips";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useEmployees } from "@/stores/employees-store";
import { useAssignments } from "@/stores/assignments-store";
import { useRole } from "@/stores/role-store";
import type { Employee } from "@/types/models";
import { isStaffable } from "@/utils/staffable";
import { jobTitleOf } from "@/utils/job-title";
import { SkillRequestsPanel } from "./skill-requests-panel";

// Who is working on what right now. A lead sees their own team (themselves
// included); a manager sees everyone.
export function TeamAssignments({ lead }: { lead: Employee }) {
  const { employees } = useEmployees();
  const { role } = useRole();
  const { assignments, activeProjectsOf } = useAssignments();
  const isLead = role === "Lead";
  const people = (
    isLead
      ? employees.filter((employee) => employee.teamLeadId === lead.id)
      : employees.filter(isStaffable)
  )
    .map((employee) => ({
      employee,
      projects: activeProjectsOf(employee.id),
      pending: assignments.filter(
        (item) => item.employeeId === employee.id && item.status === "Pending",
      ).length,
    }))
    // The lead first, then the busiest people.
    .sort(
      (a, b) =>
        Number(b.employee.id === lead.id && isLead) -
          Number(a.employee.id === lead.id && isLead) ||
        b.projects.length - a.projects.length ||
        a.employee.name.localeCompare(b.employee.name),
    );
  const onProjects = people.filter((person) => person.projects.length).length;
  const pager = usePagination(people);

  return (
    <>
      <PageHeader
        title={isLead ? "Team assignments" : "Assignments"}
        description={
          isLead
            ? "What everyone on your team, including you, is working on right now."
            : "What everyone in the organization is working on right now."
        }
      />
      <div className="team-summary card">
        <div>
          <strong>{people.length}</strong>
          <span>{isLead ? "people on your team" : "people"}</span>
        </div>
        <div>
          <strong>{onProjects}</strong>
          <span>on a project</span>
        </div>
        <div>
          <strong>{people.length - onProjects}</strong>
          <span>free for new work</span>
        </div>
      </div>
      <SkillRequestsPanel leadId={lead.id} />
      <section
        className="card team-board"
        aria-label="Current projects by person"
      >
        <div className="team-board-head" aria-hidden="true">
          <span>Person</span>
          <span>Current projects</span>
          <span>Invitations</span>
        </div>
        <ul>
          {pager.pageItems.map(({ employee, projects, pending }) => (
            <li key={employee.id} className="team-board-row">
              <Link className="team-person" href={paths.employee(employee.id)}>
                <Avatar employee={employee} small />
                <span>
                  <strong>
                    {employee.name}
                    {isLead && employee.id === lead.id && (
                      <em className="you-tag">You</em>
                    )}
                  </strong>
                  <small>{jobTitleOf(employee.role)}</small>
                </span>
              </Link>
              <ProjectChips projects={projects} empty="Free for new work" />
              <span className={pending ? "pending-badge" : "team-none"}>
                {pending ? `${pending} awaiting reply` : "—"}
              </span>
            </li>
          ))}
        </ul>
        <Pagination
          {...pager}
          noun="people"
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      </section>
    </>
  );
}
