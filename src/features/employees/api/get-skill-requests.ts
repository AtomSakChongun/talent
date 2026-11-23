import { apiFetch } from "@/lib/api-client";
import type { SkillRequest } from "@/types/models";
import {
  toSkillRequest,
  type SkillRequestResponse,
} from "./skill-request-response";

// GET /skill-requests — every status. The backend scopes it to the caller:
// a manager gets everyone's, a lead their team's, an employee their own.
export async function getSkillRequests(): Promise<SkillRequest[]> {
  try {
    const rows = await apiFetch<SkillRequestResponse[]>("/skill-requests");
    return rows.map(toSkillRequest);
  } catch (error) {
    console.error("GET /skill-requests failed", error);
    return [];
  }
}
