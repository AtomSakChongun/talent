"use client";

import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import type { Employee, Project } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

// Which required skills the planned team already covers, and where the gaps
// are. Pending and confirmed people count as planned but render faded.
export function RequirementCoverage({
  project,
  teamKnown,
  committed,
  planned,
  recommended,
}: {
  project: Project;
  /** False when the viewer can't see the team, so coverage is unknown. */
  teamKnown: boolean;
  committed: Employee[];
  planned: Employee[];
  recommended?: Employee[];
}) {
  const { t } = useLocale();
  if (!teamKnown) {
    return (
      <section className="card coverage-card">
        <div className="section-head">
          <h2>{t("pform.required")}</h2>
        </div>
        <div className="tags coverage-tags">
          {project.skills.map((skill) => (
            <Tag key={skill}>{skill}</Tag>
          ))}
        </div>
      </section>
    );
  }

  const team = [...committed, ...planned];
  const covered = project.skills.filter((skill) =>
    team.some((employee) => employee.skills.includes(skill)),
  ).length;

  return (
    <section className="card coverage-card">
      <div className="section-head">
        <div>
          <h2>{t("pform.required")}</h2>
          <p>
            {t("coverage.covered", {
              count: covered,
              total: project.skills.length,
            })}
          </p>
        </div>
      </div>
      <ul className="coverage-list">
        {project.skills.map((skill) => {
          const holders = team.filter((employee) =>
            employee.skills.includes(skill),
          );
          const candidates =
            recommended?.filter((employee) => employee.skills.includes(skill))
              .length ?? 0;
          return (
            <li
              key={skill}
              className={`coverage-row ${holders.length ? "covered" : "gap"}`}
            >
              <strong>{skill}</strong>
              {holders.length ? (
                <>
                  <div className="coverage-people" aria-hidden="true">
                    {holders.map((employee) =>
                      committed.includes(employee) ? (
                        <Avatar employee={employee} small key={employee.id} />
                      ) : (
                        <span className="seat-pending" key={employee.id}>
                          <Avatar employee={employee} small />
                        </span>
                      ),
                    )}
                  </div>
                  <span>
                    {holders.map((employee) => employee.name).join(", ")}
                  </span>
                </>
              ) : (
                <span className="coverage-gap">
                  {t("coverage.notYet")}
                  {recommended &&
                    (candidates
                      ? t(
                          candidates === 1
                            ? "coverage.recommended.one"
                            : "coverage.recommended.other",
                          { count: candidates },
                        )
                      : t("coverage.noOne"))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
