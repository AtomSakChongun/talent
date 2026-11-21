import { apiFetch } from "@/lib/api-client";
import { EMPLOYEE_LEVELS } from "@/types/models";
import type { LevelOption } from "../types";

// GET /users/dropdown/levels → [{ "id": 1, "name": "Junior" }, ...]
type LevelResponse = {
  id: number;
  name: string;
}[];

export async function getLevels(): Promise<LevelOption[] | null> {
  try {
    const levels = await apiFetch<LevelResponse>("/users/dropdown/levels");
    // Match by name; levels the app doesn't know can't be stored, so skip them.
    return levels.flatMap(({ id, name }) => {
      const value = EMPLOYEE_LEVELS.find(
        (level) => level.toLowerCase() === name.trim().toLowerCase(),
      );
      return value ? [{ id, value, label: name.trim() }] : [];
    });
  } catch {
    return null;
  }
}
