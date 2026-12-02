import { apiFetch } from "@/lib/api-client";
import type { JobPositionOption } from "../types";

// GET /dropdowns/employmenttypes — same { id, name } shape as job positions.
export async function getEmploymentTypes(): Promise<
  JobPositionOption[] | null
> {
  try {
    const types = await apiFetch<{ id: number; name: string }[]>(
      "/dropdowns/employmenttypes",
    );
    return types.map(({ id, name }) => ({ id, name: name.trim() }));
  } catch {
    return null;
  }
}
