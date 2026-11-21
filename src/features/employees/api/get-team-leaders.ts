import { apiFetch } from "@/lib/api-client";
import type { TeamLeadOption } from "../types";

type TeamLeaderResponse = {
  id: number;
  name: string;
}[];

export async function getTeamLeaders(): Promise<TeamLeadOption[] | null> {
  try {
    const leaders = await apiFetch<TeamLeaderResponse>(
      "/users/dropdown/teamleaders",
    );
    return leaders.map(({ id, name }) => ({ id, name: name.trim() }));
  } catch {
    return null;
  }
}
