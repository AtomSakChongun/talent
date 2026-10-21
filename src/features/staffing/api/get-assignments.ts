import { assignments } from "@/lib/mock-db";
import type { Assignment } from "@/types/models";

export async function getAssignments(): Promise<Assignment[]> {
  return assignments;
}
