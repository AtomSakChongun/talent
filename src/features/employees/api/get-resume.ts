import { apiFetch, ApiError } from "@/lib/api-client";

type ResumeResponse = {
  profile: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    job_position: string | null;
    level: string | null;
    description: string | null;
    experience: number;
    team_leader?: {
      first_name: string;
      last_name: string;
      email: string;
      role: string;
    } | null;
  };
  skills: {
    name: string;
    category: string;
    proficiency: string | null;
    is_verified: boolean;
  }[];
  projects: {
    name: string;
    client: string;
    description: string;
    job_position: string;
    status: "accepted" | "completed";
    started_at: string | null;
    ended_at: string | null;
  }[];
};

export type Resume = ResumeResponse;

// GET /users/{id}/resume — already sorted by the backend. Null when there's
// no such person (404, or 400 for an id that can't be one).
export async function getResume(id: number): Promise<Resume | null> {
  try {
    return await apiFetch<ResumeResponse>(`/users/${id}/resume`);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    )
      return null;
    throw error;
  }
}
