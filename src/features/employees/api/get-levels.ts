import { apiFetch } from "@/lib/api-client";
import { EMPLOYEE_LEVELS } from "@/types/models";
import type { LevelOption } from "../types";

type LevelResponse = {
  id: number;
  name: string;
}[];

export async function getLevels(): Promise<LevelOption[] | null> {
  try {
    const levels = await apiFetch<LevelResponse>("/dropdowns/levels");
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
