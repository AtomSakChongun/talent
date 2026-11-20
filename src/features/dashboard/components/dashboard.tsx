"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import { isStaffable } from "@/utils/staffable";
import { AttentionList, type AttentionItem } from "./attention-list";
import { MetricCard } from "./metric-card";
import { RecentlyAvailable } from "./recently-available";
import { RecentlyCompleted } from "./recently-completed";
import { SkillCoverage } from "./skill-coverage";

export function Dashboard() {
  const employees = useSkilledEmployees(useEmployees().employees);
  const { role } = useRole();
  const { projects, selectProject } = useProjects();
  const { assignments, activeProjectsOf } = useAssignments();
  const isLead = role === "Lead";

  // Managers don't take projects, so they aren't counted as free or busy.
  const people = employees.filter(isStaffable).map((employee) => ({
    employee,
    projectCount: activeProjectsOf(employee.id).length,
  }));
  const free = people.filter((person) => !person.projectCount).length;
  const managers = employees.length - people.length;
  const pending = assignments.filter((item) => item.status === "Pending");
  const running = projects.filter((p) => p.status !== "Completed");
  const staffed = running.filter((p) => p.status === "Staffed").length;

  const priorityOrder = { High: 0, Medium: 1, Low: 2 };
  const attention: AttentionItem[] = running
    .filter((project) => project.status !== "Staffed")
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .map((project) => {
      const sent = assignments.filter((item) => item.projectId === project.id);
      const joined = sent.filter((item) => item.status === "Accepted").length;
      const awaiting = sent.filter((item) => item.status === "Pending").length;
      const open = Math.max(0, project.teamSize - joined - awaiting);
      return {
        projectId: project.id,
        name: project.name,
        need: [
          open && `Needs ${open} more ${open === 1 ? "person" : "people"}`,
          awaiting && `${awaiting} awaiting reply`,
        ]
          .filter(Boolean)
          .join(" · "),
        due: `${joined} of ${project.teamSize} joined`,
        priority: project.priority,
      };
    });
  const leastBusy = [...people]
    .sort((a, b) => a.projectCount - b.projectCount)
    .slice(0, 3);
  const completed = projects
    .filter((p) => p.status === "Completed")
    .sort((a, b) => (b.endedAt ?? "").localeCompare(a.endedAt ?? ""))
    .slice(0, 3)
    .map((project) => ({
      project,
      members: assignments.filter(
        (item) => item.projectId === project.id && item.status === "Completed",
      ).length,
    }));

  return (
    <>
      <PageHeader
        title="Overview"
        description={
          isLead
            ? "Who’s free, which projects still need people, and what just ended."
            : "Staffing across the organization: who’s free and which projects need people."
        }
        action={
          <Link className="button primary" href={paths.projects}>
            <Icon name="plus" />
            New project
          </Link>
        }
      />
      <div className="metrics-grid">
        <MetricCard
          label="Total employees"
          value={String(employees.length)}
          note={[
            `${people.length - free} on a project`,
            managers > 0 &&
              `${managers} ${managers === 1 ? "manager" : "managers"}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        <MetricCard
          label="Free for new work"
          value={String(free)}
          note="Not on any project"
        />
        <MetricCard
          label="Active projects"
          value={String(running.length)}
          note={`${staffed} fully staffed`}
        />
        <MetricCard
          label="Pending assignments"
          attention={pending.length > 0}
          value={String(pending.length)}
          note={
            pending.length ? "Awaiting employee response" : "Nothing waiting"
          }
        />
      </div>
      <div className="dashboard-grid">
        <AttentionList items={attention} onSelect={selectProject} />
        <SkillCoverage employees={employees} />
      </div>
      <div className="lower-grid">
        <RecentlyAvailable people={leastBusy} />
        <RecentlyCompleted projects={completed} />
      </div>
    </>
  );
}
