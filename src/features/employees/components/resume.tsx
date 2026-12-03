import { getLocale, getTranslator } from "@/lib/locale";
import { toFailure } from "@/utils/action-failure";
import { getResume, type Resume as ResumeData } from "../api/get-resume";
import { resumePeriod } from "../utils/resume-period";
import { EmployeeNotFound } from "./employee-not-found";
import { PrintButton } from "./print-button";

export async function Resume({ employeeId }: { employeeId: number }) {
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  let resume: ResumeData | null;
  try {
    resume = await getResume(employeeId);
  } catch (error) {
    return (
      <p className="card field-error" role="alert">
        {toFailure(error, "action.loadResume", t).message}
      </p>
    );
  }
  if (!resume) return <EmployeeNotFound />;

  const { profile, skills, projects } = resume;
  const lead = profile.team_leader;
  const subtitle = [profile.job_position, profile.level]
    .filter(Boolean)
    .join(" · ");
  // Skills come sorted from the backend; group them by category in that order.
  const byCategory = Map.groupBy(skills, (skill) => skill.category);

  return (
    <>
      <div className="resume-toolbar">
        <PrintButton />
      </div>
      <article className="resume">
        <header className="resume-head">
          <h1>{`${profile.first_name} ${profile.last_name}`}</h1>
          {subtitle && <p className="resume-role">{subtitle}</p>}
          <p className="resume-contact">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </header>

        {profile.description?.trim() && (
          <section>
            <h2>{t("resume.about")}</h2>
            <p className="resume-prose">{profile.description}</p>
          </section>
        )}

        <section>
          <h2>{t("resume.experience")}</h2>
          {projects.length === 0 ? (
            <p className="resume-prose">
              {t("resume.years", { count: profile.experience })}
            </p>
          ) : (
            projects.map((project, index) => (
              <div className="resume-row" key={index}>
                <p className="resume-when">
                  {resumePeriod(
                    project.started_at,
                    project.ended_at,
                    locale,
                    t("resume.now"),
                  )}
                </p>
                <div>
                  <h3>
                    {[project.job_position, project.name]
                      .filter(Boolean)
                      .join(" — ")}
                  </h3>
                  {project.client && (
                    <p className="resume-org">{project.client}</p>
                  )}
                  {project.description && (
                    <p className="resume-prose">{project.description}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </section>

        {skills.length > 0 && (
          <section>
            <h2>{t("resume.skills")}</h2>
            {[...byCategory].map(([category, items]) => (
              <div className="resume-row" key={category}>
                <p className="resume-when">{category}</p>
                <ul className="resume-skills">
                  {items.map((skill) => (
                    <li key={skill.name}>
                      {skill.name}
                      {skill.proficiency && (
                        <span className="resume-level">
                          {" "}
                          ({skill.proficiency})
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {lead && (
          <section>
            <h2>{t("resume.references")}</h2>
            <div className="resume-row">
              <p className="resume-when">{lead.role}</p>
              <div>
                <h3>{`${lead.first_name} ${lead.last_name}`}</h3>
                <p className="resume-org">
                  <a href={`mailto:${lead.email}`}>{lead.email}</a>
                </p>
              </div>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
