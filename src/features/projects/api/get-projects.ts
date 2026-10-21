import { projects } from "@/lib/mock-db";
import type { Project } from "@/types/models";

export async function getProjects(): Promise<Project[]> {
  return projects;
}
