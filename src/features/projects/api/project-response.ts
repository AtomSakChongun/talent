import type {
  Project,
  ProjectInput,
  ProjectPriority,
  ProjectStatus,
} from "@/types/models";

// The one place project fields are translated to and from the backend.

type Priority = "high" | "medium" | "low";

export type ProjectResponse = {
  id: number;
  name: string;
  client: string;
  description: string;
  skills: string[];
  job_position_id: number;
  job_position: string;
  team_size: number;
  priority: Priority;
  status: "draft" | "matching" | "staffed" | "completed";
  owner_id: number;
  accepted_count: number;
  pending_count: number;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectBody = {
  name: string;
  client: string;
  description: string;
  skills: string[];
  job_position_id: number;
  team_size: number;
  priority: Priority;
};

const STATUS: Record<ProjectResponse["status"], ProjectStatus> = {
  draft: "Draft",
  matching: "Matching",
  staffed: "Staffed",
  completed: "Completed",
};

const PRIORITY: Record<Priority, ProjectPriority> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export function toProject(row: ProjectResponse): Project {
  return {
    id: row.id,
    name: row.name,
    client: row.client,
    description: row.description,
    skills: row.skills ?? [],
    teamSize: row.team_size,
    role: row.job_position,
    jobPositionId: row.job_position_id,
    status: STATUS[row.status],
    priority: PRIORITY[row.priority],
    ownerId: row.owner_id,
    acceptedCount: row.accepted_count,
    pendingCount: row.pending_count,
    endedAt: row.ended_at ?? undefined,
  };
}

// Built field by field so status, owner_id and ended_at are never sent.
export function toProjectBody(input: ProjectInput): ProjectBody {
  return {
    name: input.name.trim(),
    client: input.client.trim(),
    description: input.description.trim(),
    skills: input.skills.map((skill) => skill.trim()),
    job_position_id: input.jobPositionId,
    team_size: input.teamSize,
    priority: input.priority.toLowerCase() as Priority,
  };
}
