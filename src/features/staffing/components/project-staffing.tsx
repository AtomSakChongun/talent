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
import { useLocale } from "@/stores/locale-store";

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
  const { t, locale } = useLocale();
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
            text: t("staffing.sent", {
              names: formatNames(result.names, locale),
            }),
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
                  <h2 id="shortlist-heading">{t("staffing.shortlist")}</h2>
                  <p>{t("staffing.shortlistLede")}</p>
                </div>
                <span className="status matching">
                  {t("staffing.shortlisted", {
                    count: staffing.shortlist.length,
                  })}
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
                <p className="section-empty">{t("staffing.shortlistEmpty")}</p>
              )}
              {staffing.confirmed.length > 0 && (
                <div className="finalize-inline">
                  <p>
                    {t("staffing.readyToSend", {
                      count: staffing.confirmed.length,
                    })}
                  </p>
                  <button
                    className="button primary"
                    onClick={handleFinalize}
                    disabled={staffing.sending}
                    aria-busy={staffing.sending}
                  >
                    {staffing.sending
                      ? t("common.sending")
                      : t(
                          staffing.confirmed.length === 1
                            ? "decision.finalize.one"
                            : "decision.finalize.other",
                          { count: staffing.confirmed.length },
                        )}
                  </button>
                </div>
              )}
            </section>

            {staffed ? (
              <p className="section-empty">
                {t("staffing.allAccepted", { count: project.teamSize })}
              </p>
            ) : (
              <section aria-labelledby="recommended-heading">
                <div className="assignment-title">
                  <div>
                    <h2 id="recommended-heading">
                      {t("staffing.recommended")}
                    </h2>
                    <ScoreLegend />
                  </div>
                  <Link
                    className="text-button"
                    href={paths.matching}
                    onClick={() => selectProject(project.id)}
                  >
                    {t("staffing.seeAll")} <Icon name="arrow" size={14} />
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
                        noun={t("staffing.recommendationsNoun")}
                        onPageChange={recommendedPager.setPage}
                        onPageSizeChange={recommendedPager.setPageSize}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="section-empty">{t("staffing.everyoneIn")}</p>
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
