import type { Assignment, Employee, Project } from "@/types/models";

export type Match = {
  employee: Employee;
  score: number;
  matched: string[];
  activeProjects: number;
  /** Points behind the score, so the UI can show where it comes from. */
  parts: { skills: number; capacity: number; experience: number; role: number };
};

export type Invitation = {
  assignment: Assignment;
  project: Project;
};

// Where a shortlisted candidate is in the lead's workflow. "Shortlisted" and
// "Confirmed" are local until the lead finalizes; the rest come from the store.
export type CandidateState = "Shortlisted" | "Confirmed" | Assignment["status"];
