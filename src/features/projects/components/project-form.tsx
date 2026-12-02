"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { Combobox } from "@/components/ui/combobox";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { useEmployees } from "@/stores/employees-store";
import { useProjects } from "@/stores/projects-store";
import { useSkills } from "@/stores/skills-store";
import type { ActionResult } from "@/types/action-result";
import type { Project, ProjectInput, ProjectPriority } from "@/types/models";
import { isStaffable } from "@/utils/staffable";
import {
  MAX_NAME_LENGTH,
  toFormErrors,
  validateProject,
  type ProjectErrors,
  type ProjectField,
} from "../utils/validate-project";
import {
  repeatOf,
  RequiredSkillsTable,
  skillInputId,
  type SkillRow,
} from "./required-skills-table";
import { useLocale } from "@/stores/locale-store";

export type JobPosition = { id: number; name: string };

const FIELD_ORDER: ProjectField[] = [
  "name",
  "client",
  "jobPositionId",
  "description",
  "skills",
  "teamSize",
  "priority",
];

// Creates a project, or edits the one passed in.
export function ProjectForm({
  project,
  jobPositions,
  onSubmit,
}: {
  project?: Project;
  /** From the backend; null when they couldn't be loaded. */
  jobPositions: JobPosition[] | null;
  /** Save the form; a failure keeps it open and says why. */
  onSubmit: (input: ProjectInput) => Promise<ActionResult<unknown>>;
}) {
  // Next keeps visited pages in the document, so the create and edit forms can
  // both be there: ids are unique to each form.
  const { t } = useLocale();
  const formId = useId();
  const fieldId = (field: ProjectField) => `${formId}-${field}`;
  const [skillRows, setSkillRows] = useState<SkillRow[]>(
    project?.skills.length
      ? project.skills.map((name, index) => ({ id: index + 1, name }))
      : [{ id: 1, name: "" }],
  );
  const [errors, setErrors] = useState<ProjectErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { skillsOf } = useSkills();
  const { employees } = useEmployees();
  const { projects } = useProjects();
  // Skills people who can be staffed have, plus any other projects asked for.
  // Most common first.
  const skillOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const employee of employees.filter(isStaffable)) {
      for (const { name } of skillsOf(employee.id)) {
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
    }
    const names = new Set([
      ...counts.keys(),
      ...projects.flatMap((project) => project.skills),
    ]);
    return [...names]
      .map((name) => ({ name, people: counts.get(name) ?? 0 }))
      .sort((a, b) => b.people - a.people || a.name.localeCompare(b.name));
  }, [employees, projects, skillsOf]);
  // Matching compares exact names, so typing "react" uses the "React" that
  // people or other projects already list.
  const knownName = (name: string) => {
    const key = name.trim().toLowerCase();
    return (
      skillOptions.find((option) => option.name.trim().toLowerCase() === key)
        ?.name ?? name.trim()
    );
  };
  const [form, setForm] = useState({
    name: project?.name ?? "",
    client: project?.client ?? "",
    description: project?.description ?? "",
    jobPositionId: project ? String(project.jobPositionId) : "",
    teamSize: String(project?.teamSize ?? 4),
    priority: project?.priority ?? ("High" as ProjectPriority),
  });
  const positions = (jobPositions ?? []).map(({ id, name }) => ({
    value: String(id),
    label: name,
  }));
  // Keep the saved role selectable even when the list no longer has it.
  if (
    project &&
    !positions.some((item) => item.value === String(project.jobPositionId))
  ) {
    positions.push({
      value: String(project.jobPositionId),
      label: project.role,
    });
  }

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function showErrors(found: ProjectErrors) {
    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    if (!first) return;
    if (first === "skills") {
      const repeated = skillRows.find(
        (_, index) => repeatOf(skillRows, index) >= 0,
      );
      const row = repeated ?? skillRows[0];
      document.getElementById(skillInputId(formId, row.id))?.focus();
      return;
    }
    const target = document.getElementById(fieldId(first));
    (target?.matches("input, textarea")
      ? target
      : target?.querySelector<HTMLElement>("button")
    )?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setFormError(null);
    const input = {
      name: form.name.trim(),
      client: form.client.trim(),
      description: form.description.trim(),
      skills: skillRows.map((row) => knownName(row.name)).filter(Boolean),
      jobPositionId: form.jobPositionId ? Number(form.jobPositionId) : null,
      teamSize: Number(form.teamSize),
      priority: form.priority,
    };
    const found = validateProject(input, t);
    if (Object.keys(found).length || input.jobPositionId === null) {
      showErrors(found);
      return;
    }
    setErrors({});
    setSaving(true);
    let result: ActionResult<unknown>;
    try {
      result = await onSubmit({ ...input, jobPositionId: input.jobPositionId });
    } catch {
      result = {
        ok: false,
        status: null,
        message: t("err.offline"),
      };
    }
    setSaving(false);
    if (result.ok) return;
    const fieldErrors = toFormErrors(result.fields);
    if (Object.keys(fieldErrors).length) showErrors(fieldErrors);
    else setFormError(result.message);
  }

  function changeTeamSize(delta: number) {
    set(
      "teamSize",
      String(Math.max(1, Math.floor(Number(form.teamSize) || 0) + delta)),
    );
  }

  const errorId = (field: ProjectField) =>
    errors[field] ? `${fieldId(field)}-error` : undefined;
  const errorText = (field: ProjectField) =>
    errors[field] && (
      <p className="field-error" id={errorId(field)} role="alert">
        {errors[field]}
      </p>
    );

  return (
    <form className="project-form-layout" onSubmit={submit} noValidate>
      <div className="form-main">
        <section className="card form-section">
          <div className="form-step">
            <span>1</span>
            <div>
              <h2>{t("pform.details")}</h2>
              <p>{t("pform.detailsLede")}</p>
            </div>
          </div>
          <div className="field-grid">
            <label className="field wide">
              <span>{t("pform.name")}</span>
              <input
                maxLength={MAX_NAME_LENGTH}
                id={fieldId("name")}
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errorId("name")}
                placeholder={t("pform.namePh")}
              />
              {errorText("name")}
            </label>
            <label className="field">
              <span>{t("pform.client")}</span>
              <input
                id={fieldId("client")}
                value={form.client}
                onChange={(event) => set("client", event.target.value)}
                aria-invalid={Boolean(errors.client)}
                aria-describedby={errorId("client")}
                placeholder={t("pform.clientPh")}
              />
              {errorText("client")}
            </label>
            <div className="field">
              <label htmlFor={fieldId("jobPositionId")}>
                {t("pform.role")}
              </label>
              <Combobox
                id={fieldId("jobPositionId")}
                value={form.jobPositionId}
                onChange={(id) => set("jobPositionId", id)}
                options={positions}
                placeholder={t("pform.rolePh")}
                emptyText={t("form.positionEmpty")}
                invalid={Boolean(errors.jobPositionId)}
                describedBy={errorId("jobPositionId")}
              />
              {errorText("jobPositionId")}
              {jobPositions === null && (
                <p className="field-error" role="alert">
                  {t("pform.rolesFailed")}
                </p>
              )}
            </div>
            <label className="field wide">
              <span>{t("pform.summary")}</span>
              <textarea
                id={fieldId("description")}
                value={form.description}
                onChange={(event) => set("description", event.target.value)}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errorId("description")}
                placeholder={t("pform.summaryPh")}
                rows={3}
              />
              {errorText("description")}
            </label>
          </div>
        </section>

        <section className="card form-section">
          <div className="form-step">
            <span>2</span>
            <div>
              <h2>{t("pform.skillsTeam")}</h2>
              <p>{t("pform.skillsLede")}</p>
            </div>
          </div>
          <div className="field">
            <span id={`${formId}-skills-label`}>{t("pform.required")}</span>
            <RequiredSkillsTable
              formId={formId}
              labelledBy={`${formId}-skills-label`}
              rows={skillRows}
              onChange={(rows) => {
                setSkillRows(rows);
                setErrors((current) => ({ ...current, skills: undefined }));
              }}
              options={skillOptions}
              error={errors.skills}
            />
          </div>
          <div className="field-grid compact">
            <div className="field">
              <label htmlFor={fieldId("teamSize")}>{t("pform.teamSize")}</label>
              <div
                className={`number-input ${errors.teamSize ? "invalid" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => changeTeamSize(-1)}
                  aria-label={t("pform.decrease")}
                >
                  −
                </button>
                <input
                  id={fieldId("teamSize")}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={form.teamSize}
                  onChange={(event) => set("teamSize", event.target.value)}
                  aria-invalid={Boolean(errors.teamSize)}
                  aria-describedby={errorId("teamSize")}
                />
                <button
                  type="button"
                  onClick={() => changeTeamSize(1)}
                  aria-label={t("pform.increase")}
                >
                  +
                </button>
              </div>
              {errorText("teamSize")}
            </div>
            <div className="field" id={fieldId("priority")}>
              <span id={`${formId}-priority-label`}>{t("pform.priority")}</span>
              <Select
                labelledBy={`${formId}-priority-label`}
                value={form.priority}
                onChange={(priority) => set("priority", priority)}
                invalid={Boolean(errors.priority)}
                describedBy={errorId("priority")}
                options={[
                  ...(["High", "Medium", "Low"] as const).map((value) => ({
                    value,
                    label: t("priority.label", {
                      priority: t(`priority.${value}`),
                    }),
                  })),
                ]}
              />
              {errorText("priority")}
            </div>
          </div>
        </section>
      </div>

      <aside className="form-side">
        <div className="card summary-card">
          <h2>{project ? t("pform.saveYours") : t("pform.ready")}</h2>
          <p>{t("pform.readyBody")}</p>
          <div className="summary-list">
            {[
              t("pform.factor.skill"),
              t("pform.factor.experience"),
              t("pform.factor.current"),
              t("pform.factor.role"),
            ].map((item) => (
              <span key={item}>
                <Icon name="check" />
                {item}
              </span>
            ))}
          </div>
          {formError && (
            <p className="field-error" role="alert">
              {formError}
            </p>
          )}
          <button
            className="button primary full"
            type="submit"
            disabled={saving}
            aria-busy={saving}
          >
            {saving ? (
              t("common.saving")
            ) : project ? (
              t("common.saveChanges")
            ) : (
              <>
                {t("pform.saveFind")} <Icon name="arrow" />
              </>
            )}
          </button>
          <small>{t("pform.noEnd")}</small>
        </div>
      </aside>
    </form>
  );
}
