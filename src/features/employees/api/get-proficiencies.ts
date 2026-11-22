import { apiFetch } from "@/lib/api-client";
import { SKILL_LEVELS } from "@/types/models";
import type { ProficiencyOption } from "../types";

// GET /dropdowns/proficiencies → [{ "id": 1, "name": "Beginner" }, ...]
type ProficiencyResponse = {
  id: number;
  name: string;
}[];

export async function getProficiencies(): Promise<ProficiencyOption[] | null> {
  try {
    const proficiencies = await apiFetch<ProficiencyResponse>(
      "/dropdowns/proficiencies",
    );
    // Match by name, ignoring case ("expert" is Expert); levels the app
    // doesn't know can't be scored by matching, so skip them.
    return proficiencies.flatMap(({ id, name }) => {
      const value = SKILL_LEVELS.find(
        (level) => level.toLowerCase() === name.trim().toLowerCase(),
      );
      return value ? [{ id, value, label: value }] : [];
    });
  } catch {
    return null;
  }
}
