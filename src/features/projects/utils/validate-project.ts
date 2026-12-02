import { translate, type Translate } from "@/lib/i18n";
import type { ProjectInput } from "@/types/models";

export const MAX_NAME_LENGTH = 150;

export type ProjectField =
  | "name"
  | "client"
  | "description"
  | "skills"
  | "jobPositionId"
  | "teamSize"
  | "priority";

export type ProjectErrors = Partial<Record<ProjectField, string>>;

const FIELD_OF: Record<string, ProjectField> = {
  name: "name",
  client: "client",
  description: "description",
  skills: "skills",
  job_position_id: "jobPositionId",
  team_size: "teamSize",
  priority: "priority",
};

/** Backend field errors, keyed by the form's own fields. */
export function toFormErrors(
  fields: Record<string, string> | undefined,
): ProjectErrors {
  const errors: ProjectErrors = {};
  for (const [key, text] of Object.entries(fields ?? {})) {
    const field = FIELD_OF[key.replace(/\[\d+\].*$/, "")];
    if (field) errors[field] ??= text;
  }
  return errors;
}

export function validateProject(
  input: Omit<ProjectInput, "jobPositionId"> & { jobPositionId: number | null },
  t: Translate = (key, params) => translate("en", key, params),
): ProjectErrors {
  const errors: ProjectErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = t("project.err.name");
  else if ([...name].length > MAX_NAME_LENGTH)
    errors.name = t("project.err.nameLong", { max: MAX_NAME_LENGTH });
  if (input.jobPositionId === null)
    errors.jobPositionId = t("project.err.role");
  const keys = input.skills.map((skill) => skill.trim().toLowerCase());
  if (!keys.length) errors.skills = t("project.err.skills");
  else if (new Set(keys).size < keys.length)
    errors.skills = t("project.err.repeat");
  if (!Number.isInteger(input.teamSize) || input.teamSize < 1)
    errors.teamSize = t("project.err.teamSize");
  return errors;
}
