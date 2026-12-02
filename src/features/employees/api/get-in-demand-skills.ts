import { apiFetch } from "@/lib/api-client";

/** A skill open projects ask for that this person doesn't have yet. */
export type InDemandSkill = {
  name: string;
  /** Open projects that ask for it. */
  projectCount: number;
  /** People in the company who already have it. */
  holderCount: number;
};

type InDemandResponse = {
  name: string;
  project_count: number;
  holder_count: number;
}[];

// GET /skillmatrix/user/{userId}/in-demand — the backend already sorts it
// (fewest holders first), so the order is kept as is.
export async function getInDemandSkills(
  userId: number,
): Promise<InDemandSkill[]> {
  const rows = await apiFetch<InDemandResponse>(
    `/skillmatrix/user/${userId}/in-demand`,
  );
  return rows.map((row) => ({
    name: row.name,
    projectCount: row.project_count,
    holderCount: row.holder_count,
  }));
}
