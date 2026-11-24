import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import type { Employee, Project } from "@/types/models";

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
  if (!teamKnown) {
    return (
      <section className="card coverage-card">
        <div className="section-head">
          <h2>Required skills</h2>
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
          <h2>Required skills</h2>
          <p>
            {covered} of {project.skills.length} covered by the planned team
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
                  Not covered yet
                  {recommended &&
                    (candidates
                      ? ` · ${candidates} recommended ${candidates === 1 ? "person has" : "people have"} it`
                      : " · no one available has it")}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
