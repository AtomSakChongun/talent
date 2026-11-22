import { apiFetch } from "@/lib/api-client";
import type { JobPositionOption } from "../types";

type JobPositionResponse = {
  id: number;
  name: string;
}[];

export async function getJobPositions(): Promise<JobPositionOption[] | null> {
  try {
    const positions = await apiFetch<JobPositionResponse>(
      "/dropdowns/jobpositions",
    );
    return positions.map(({ id, name }) => ({ id, name: name.trim() }));
  } catch {
    return null;
  }
}
