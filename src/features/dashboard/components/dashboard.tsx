"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import type { Employee } from "@/types/models";
import { AttentionList, type AttentionItem } from "./attention-list";
import { MetricCard } from "./metric-card";
import { RecentlyAvailable } from "./recently-available";
import { RecentlyCompleted } from "./recently-completed";
import { SkillCoverage } from "./skill-coverage";

export function Dashboard({
  employees: baseEmployees,
}: {
  employees: Employee[];
}) {
  const employees = useSkilledEmployees(baseEmployees);
  const { role } = useRole();
  const { projects, selectProject } = useProjects();
  const { assignments, activeProjectsOf } = useAssignments();
  const isLead = role === "Lead";

  const people = employees.map((employee) => ({
    employee,
    projectCount: activeProjectsOf(employee.id).length,
  }));
  const free = people.filter((person) => !person.projectCount).length;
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
        title={`Good morning, ${isLead ? "Daniel" : "Olivia"}`}
        description={
          isLead
            ? "Here’s what needs your attention across current project teams."
            : "Here’s what’s happening across your teams today."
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
          note={`${employees.length - free} on a project`}
          icon="users"
          tone="mint"
        />
        <MetricCard
          label="Free for new work"
          value={String(free)}
          note="Not on any project"
          icon="trend"
          tone="blue"
        />
        <MetricCard
          label="Active projects"
          value={String(running.length)}
          note={`${staffed} fully staffed`}
          icon="briefcase"
          tone="violet"
        />
        <MetricCard
          label="Pending assignments"
          value={String(pending.length)}
          note={
            pending.length ? "Awaiting employee response" : "Nothing waiting"
          }
          icon="clock"
          tone="amber"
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
