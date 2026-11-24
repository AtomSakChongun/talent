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
): ProjectErrors {
  const errors: ProjectErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "Enter a project name.";
  else if ([...name].length > MAX_NAME_LENGTH)
    errors.name = `Use at most ${MAX_NAME_LENGTH} characters.`;
  if (input.jobPositionId === null)
    errors.jobPositionId = "Choose a primary role.";
  const keys = input.skills.map((skill) => skill.trim().toLowerCase());
  if (!keys.length)
    errors.skills =
      "Add at least one required skill so we can match people to this project.";
  else if (new Set(keys).size < keys.length)
    errors.skills = "Each skill can be listed once. Remove the repeated one.";
  if (!Number.isInteger(input.teamSize) || input.teamSize < 1)
    errors.teamSize = "Enter a whole number of people, 1 or more.";
  return errors;
}
