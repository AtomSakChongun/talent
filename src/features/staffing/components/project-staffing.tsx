"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import type { Employee, Person, Project } from "@/types/models";
import { useProjectStaffing } from "../hooks/use-project-staffing";
import { formatNames } from "../utils/format-names";
import { AssignmentCard } from "./assignment-card";
import { DecisionPanel } from "./decision-panel";
import { MatchCard } from "./match-card";
import { ProjectTeam } from "./project-team";
import { RequirementCoverage } from "./requirement-coverage";

export function ProjectStaffing({
  projectId,
  employees,
  lead,
}: {
  projectId: number;
  employees: Employee[];
  lead: Person;
}) {
  const { projects } = useProjects();
  const project = projects.find((item) => item.id === projectId);
  if (!project) return null;
  return <Staffing project={project} employees={employees} lead={lead} />;
}

function Staffing({
  project,
  employees: baseEmployees,
  lead,
}: {
  project: Project;
  employees: Employee[];
  lead: Person;
}) {
  const employees = useSkilledEmployees(baseEmployees);
  const { role } = useRole();
  const { selectProject } = useProjects();
  const staffing = useProjectStaffing(project, employees, lead);
  const [toast, setToast] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const ended = project.status === "Completed";
  const canStaff = role !== "Employee" && !ended;

  // Rank stays global so "Best match" only marks the overall top candidate.
  const recommendations = employees
    .map(staffing.matchOf)
    .sort((a, b) => b.score - a.score)
    .map((match, index) => ({ match, rank: index + 1 }))
    .filter(
      ({ match }) =>
        !staffing.shortlist.includes(match.employee.id) &&
        !staffing.sentTo(match.employee.id),
    );

  const recommendedPager = usePagination(recommendations);

  function handleFinalize() {
    const names = staffing.finalizeConfirmed();
    if (!names.length) return;
    setToast(
      `Assignment request sent to ${formatNames(names)}. You'll be notified when they respond.`,
    );
  }

  return (
    <div className="assignment-layout">
      <div className="project-detail-main">
        <RequirementCoverage
          project={project}
          committed={ended ? staffing.completed : staffing.accepted}
          planned={ended ? [] : [...staffing.pending, ...staffing.confirmed]}
          recommended={
            canStaff
              ? recommendations.map(({ match }) => match.employee)
              : undefined
          }
        />

        {canStaff && (
          <>
            <section aria-labelledby="shortlist-heading">
              <div className="assignment-title">
                <div>
                  <h2 id="shortlist-heading">Shortlist</h2>
                  <p>
                    Confirm the people you want, then finalize to send requests.
                  </p>
                </div>
                <span className="status matching">
                  {staffing.candidates.length} shortlisted
                </span>
              </div>
              {staffing.candidates.length ? (
                staffing.candidates.map((employee) => {
                  const state = staffing.stateOf(employee.id);
                  return (
                    <AssignmentCard
                      key={employee.id}
                      match={staffing.matchOf(employee)}
                      state={state}
                      currentProjects={staffing.otherProjectsOf(employee.id)}
                      canConfirm={
                        state === "Confirmed" || staffing.openSeats > 0
                      }
                      onRemove={() => staffing.remove(employee.id)}
                      onToggleConfirm={() =>
                        staffing.toggleConfirmed(employee.id)
                      }
                    />
                  );
                })
              ) : (
                <p className="section-empty">
                  No one shortlisted yet. Add people from the recommendations
                  below.
                </p>
              )}
            </section>

            <section aria-labelledby="recommended-heading">
              <div className="assignment-title">
                <div>
                  <h2 id="recommended-heading">Recommended for this project</h2>
                  <p>
                    Ranked by required skills, current projects and experience.
                  </p>
                </div>
                <Link
                  className="text-button"
                  href={paths.matching}
                  onClick={() => selectProject(project.id)}
                >
                  See all in Smart Matching <Icon name="arrow" size={14} />
                </Link>
              </div>
              {recommendations.length ? (
                <div className="match-list">
                  {recommendedPager.pageItems.map(({ match, rank }) => (
                    <MatchCard
                      key={match.employee.id}
                      match={match}
                      rank={rank}
                      requiredSkillCount={project.skills.length}
                      shortlisted={false}
                      onToggleShortlist={() =>
                        staffing.toggleShortlist(match.employee.id)
                      }
                    />
                  ))}
                  <div className="card pagination-card">
                    <Pagination
                      {...recommendedPager}
                      noun="recommendations"
                      onPageChange={recommendedPager.setPage}
                      onPageSizeChange={recommendedPager.setPageSize}
                    />
                  </div>
                </div>
              ) : (
                <p className="section-empty">
                  Everyone who fits is already shortlisted or invited.
                </p>
              )}
            </section>
          </>
        )}
      </div>

      {canStaff ? (
        <DecisionPanel
          project={project}
          accepted={staffing.accepted}
          pending={staffing.pending}
          confirmed={staffing.confirmed}
          onFinalize={handleFinalize}
        />
      ) : (
        <ProjectTeam
          project={project}
          accepted={ended ? staffing.completed : staffing.accepted}
          pending={ended ? [] : staffing.pending}
        />
      )}
      <Toast message={toast} onDismiss={dismissToast} />
    </div>
  );
}
