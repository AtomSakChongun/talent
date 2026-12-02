"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { SoonButton } from "@/components/ui/soon-button";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useEmployees } from "@/stores/employees-store";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";
import { useSkilledEmployees } from "@/stores/skills-store";
import { currentAssignment } from "@/utils/current-assignment";
import { isStaffable } from "@/utils/staffable";
import { useShortlist } from "../stores/shortlist-store";
import { getMatch } from "../utils/get-match";
import { MatchCard } from "./match-card";
import { ScoreLegend } from "./score-breakdown";
import { useLocale } from "@/stores/locale-store";

export function SmartMatching() {
  const { t } = useLocale();
  const employees = useSkilledEmployees(useEmployees().employees);
  const { projects, selectedProject, selectProject } = useProjects();
  const { assignments, activeProjectsOf } = useAssignments();
  const { getShortlist, toggle } = useShortlist();
  // Ended projects can't take new people.
  const openProjects = projects.filter((item) => item.status !== "Completed");
  const project =
    openProjects.find((item) => item.id === selectedProject?.id) ??
    openProjects[0];
  const matches = project
    ? employees
        .filter(isStaffable)
        .map((employee) =>
          getMatch(
            employee,
            project,
            activeProjectsOf(employee.id).filter(
              (item) => item.id !== project.id,
            ).length,
          ),
        )
        .sort((a, b) => b.score - a.score)
    : [];
  const pager = usePagination(matches);

  if (!project) {
    return (
      <>
        <PageHeader
          title={t("matching.title")}
          description={t("matching.lede")}
        />
        <div className="card empty-state">
          <h2>{t("matching.noOpen")}</h2>
          <p>{t("matching.noOpenBody")}</p>
        </div>
      </>
    );
  }

  const shortlist = getShortlist(project.id);
  const sentLabelOf = (employeeId: number) => {
    const status = currentAssignment(
      assignments,
      project.id,
      employeeId,
    )?.status;
    if (status === "Pending") return t("sent.Pending");
    return status === "Accepted" ? t("sent.Accepted") : undefined;
  };

  return (
    <>
      <PageHeader
        title={t("matching.title")}
        description={t("matching.lede")}
        action={
          shortlist.length > 0 && (
            <Link className="button primary" href={paths.project(project.id)}>
              {t("matching.review", { count: shortlist.length })}{" "}
              <Icon name="arrow" />
            </Link>
          )
        }
      />
      <div className="match-project card">
        <div className="project-selector-icon">
          <Icon name="briefcase" />
        </div>
        <div>
          <span id="matching-project-label">{t("matching.for")}</span>
          <Select
            className="select-bare"
            labelledBy="matching-project-label"
            value={project.id}
            onChange={selectProject}
            options={openProjects.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
        </div>
        <div className="match-requirements">
          <div className="tags">
            {project.skills.map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}
          </div>
          <span>
            {project.role} ·{" "}
            {t(
              project.teamSize === 1
                ? "common.people.one"
                : "common.people.other",
              { count: project.teamSize },
            )}
          </span>
        </div>
      </div>
      <div className="matching-toolbar">
        <div>
          <strong>{t("matching.ranked", { count: matches.length })}</strong>
          <ScoreLegend />
        </div>
        <SoonButton>
          <Icon name="filter" />
          {t("matching.weighting")}
        </SoonButton>
      </div>
      <div className="match-list">
        {pager.pageItems.map((match, index) => (
          <MatchCard
            key={match.employee.id}
            match={match}
            rank={pager.offset + index + 1}
            requiredSkillCount={project.skills.length}
            shortlisted={shortlist.includes(match.employee.id)}
            sentLabel={sentLabelOf(match.employee.id)}
            onToggleShortlist={() => toggle(project.id, match.employee.id)}
          />
        ))}
      </div>
      <div className="card pagination-card boxed">
        <Pagination
          {...pager}
          noun={t("matching.candidatesNoun")}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      </div>
    </>
  );
}
