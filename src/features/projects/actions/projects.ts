"use server";

import type { ActionResult } from "@/types/action-result";
import type { Project, ProjectInput } from "@/types/models";
import { runAction } from "@/utils/run-action";
import { createProject } from "../api/create-project";
import { deleteProject } from "../api/delete-project";
import { endProject } from "../api/end-project";
import { updateProject } from "../api/update-project";

// The backend checks who may do what from the token.

export async function createProjectAction(
  input: ProjectInput,
): Promise<ActionResult<Project>> {
  return runAction(() => createProject(input), "action.createProject");
}

export async function updateProjectAction(
  id: number,
  input: ProjectInput,
): Promise<ActionResult<Project>> {
  return runAction(() => updateProject(id, input), "action.saveProject");
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  return runAction(() => deleteProject(id), "action.deleteProject");
}

export async function endProjectAction(
  id: number,
): Promise<ActionResult<Project>> {
  return runAction(() => endProject(id), "action.endProject");
}
