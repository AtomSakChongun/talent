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
import { useLocale } from "@/stores/locale-store";

export function Dashboard() {
  const employees = useSkilledEmployees(useEmployees().employees);
  const { role } = useRole();
  const { projects, selectProject } = useProjects();
  const { assignments, activeProjectsOf } = useAssignments();
  const { t } = useLocale();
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
          open &&
            t(open === 1 ? "dashboard.needs.one" : "dashboard.needs.other", {
              count: open,
            }),
          awaiting && t("dashboard.awaitingReply", { count: awaiting }),
        ]
          .filter(Boolean)
          .join(" · "),
        due: t("dashboard.joinedOf", { joined, size: project.teamSize }),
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
        title={t("dashboard.title")}
        description={
          isLead ? t("dashboard.leadLede") : t("dashboard.managerLede")
        }
        action={
          <Link className="button primary" href={paths.projects}>
            <Icon name="plus" />
            {t("dashboard.newProject")}
          </Link>
        }
      />
      <div className="metrics-grid">
        <MetricCard
          label={t("dashboard.total")}
          value={String(employees.length)}
          note={[
            t("dashboard.onProject", { count: people.length - free }),
            managers > 0 &&
              t(
                managers === 1
                  ? "dashboard.managers.one"
                  : "dashboard.managers.other",
                { count: managers },
              ),
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        <MetricCard
          label={t("dashboard.free")}
          value={String(free)}
          note={t("dashboard.freeNote")}
        />
        <MetricCard
          label={t("dashboard.active")}
          value={String(running.length)}
          note={t("dashboard.staffed", { count: staffed })}
        />
        <MetricCard
          label={t("dashboard.pending")}
          attention={pending.length > 0}
          value={String(pending.length)}
          note={
            pending.length
              ? t("dashboard.pendingNote")
              : t("dashboard.nothingWaiting")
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
