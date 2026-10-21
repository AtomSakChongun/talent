import type { Metadata } from "next";
import { ProjectRequirements } from "@/features/projects/components/project-requirements";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ProjectRequirements />;
}
