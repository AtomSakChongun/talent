"use server";

import type { ActionResult } from "@/types/action-result";
import type { Project, ProjectInput } from "@/types/models";
import { runAction } from "@/utils/action-failure";
import { createProject } from "../api/create-project";
import { deleteProject } from "../api/delete-project";
import { endProject } from "../api/end-project";
import { updateProject } from "../api/update-project";

// The backend checks who may do what from the token.

export async function createProjectAction(
  input: ProjectInput,
): Promise<ActionResult<Project>> {
  return runAction(() => createProject(input), "create the project");
}

export async function updateProjectAction(
  id: number,
  input: ProjectInput,
): Promise<ActionResult<Project>> {
  return runAction(() => updateProject(id, input), "save the project");
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  return runAction(() => deleteProject(id), "delete the project");
}

export async function endProjectAction(
  id: number,
): Promise<ActionResult<Project>> {
  return runAction(() => endProject(id), "end the project");
}
