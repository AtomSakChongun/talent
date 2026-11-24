"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useEmployees } from "@/stores/employees-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import type { Project } from "@/types/models";
import { canChangeProject, canManageProjects } from "@/utils/project-access";
import { isStaffable } from "@/utils/staffable";
import { useProjectStaffing } from "../hooks/use-project-staffing";
import { formatNames } from "../utils/format-names";
import { AssignmentCard } from "./assignment-card";
import { DecisionPanel } from "./decision-panel";
import { MatchCard } from "./match-card";
import { ProjectTeam } from "./project-team";
import { RequirementCoverage } from "./requirement-coverage";
import { ScoreLegend } from "./score-breakdown";

export function ProjectStaffing({
  projectId,
  loaded,
}: {
  projectId: number;
  /** The server's copy, for a project the list doesn't have yet. */
  loaded?: Project;
}) {
  const { projects } = useProjects();
  const project = projects.find((item) => item.id === projectId) ?? loaded;
  if (!project) return null;
  return <Staffing project={project} />;
}

function Staffing({ project }: { project: Project }) {
  const employees = useSkilledEmployees(useEmployees().employees);
  const { role } = useRole();
  const { selectProject } = useProjects();
  const staffing = useProjectStaffing(project, employees);
  const [toast, setToast] = useState<{
    text: string;
    tone: "success" | "error";
  } | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const ended = project.status === "Completed";
  const staffed = project.status === "Staffed";
  const canStaff = canChangeProject(role, project);
  // Employees only receive their own assignments, not the whole team's.
  const teamKnown = canManageProjects(role);

  // Rank stays global so "Best match" only marks the overall top candidate.
  const recommendations = employees
    .filter(isStaffable)
    .map(staffing.matchOf)
    .sort((a, b) => b.score - a.score)
    .map((match, index) => ({ match, rank: index + 1 }))
    .filter(
      ({ match }) =>
        !staffing.shortlist.includes(match.employee.id) &&
        !staffing.sentTo(match.employee.id),
    );

  const recommendedPager = usePagination(recommendations);

  async function handleFinalize() {
    const result = await staffing.finalizeConfirmed();
    if (!result) return;
    setToast(
      result.ok
        ? {
            tone: "success",
            text: `Assignment request sent to ${formatNames(result.names)}. You'll be notified when they respond.`,
          }
        : { tone: "error", text: result.message },
    );
  }

  return (
    <div className="assignment-layout">
      <div className="project-detail-main">
        <RequirementCoverage
          project={project}
          teamKnown={teamKnown}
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
                  {staffing.shortlist.length} shortlisted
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
                      declineReason={
                        staffing.sentTo(employee.id)?.declineReason
                      }
                      canConfirm={
                        state === "Confirmed" || staffing.openSeats > 0
                      }
                      onInviteAgain={() =>
                        staffing.toggleShortlist(employee.id)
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
              {staffing.confirmed.length > 0 && (
                <div className="finalize-inline">
                  <p>{staffing.confirmed.length} confirmed, ready to send</p>
                  <button
                    className="button primary"
                    onClick={handleFinalize}
                    disabled={staffing.sending}
                    aria-busy={staffing.sending}
                  >
                    {staffing.sending
                      ? "Sending…"
                      : `Finalize ${staffing.confirmed.length} assignment${staffing.confirmed.length === 1 ? "" : "s"}`}
                  </button>
                </div>
              )}
            </section>

            {staffed ? (
              <p className="section-empty">
                All {project.teamSize} seats are accepted, so there is no one
                left to recommend.
              </p>
            ) : (
              <section aria-labelledby="recommended-heading">
                <div className="assignment-title">
                  <div>
                    <h2 id="recommended-heading">
                      Recommended for this project
                    </h2>
                    <ScoreLegend />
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
            )}
          </>
        )}
      </div>

      {canStaff ? (
        <DecisionPanel
          project={project}
          accepted={staffing.accepted}
          pending={staffing.pending}
          confirmed={staffing.confirmed}
          sending={staffing.sending}
          onFinalize={handleFinalize}
        />
      ) : (
        <ProjectTeam
          project={project}
          teamKnown={teamKnown}
          accepted={ended ? staffing.completed : staffing.accepted}
          pending={ended ? [] : staffing.pending}
        />
      )}
      <Toast
        message={toast?.text ?? null}
        tone={toast?.tone}
        onDismiss={dismissToast}
      />
    </div>
  );
}
