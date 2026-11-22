import { apiFetch } from "@/lib/api-client";

// GET /dropdowns/skillcategories → [{ "id": 1, "name": "Engineering" }, ...]
type SkillCategoryResponse = {
  id: number;
  name: string;
}[];

/** Category names, in the backend's order; null when they can't be loaded. */
export async function getSkillCategories(): Promise<string[] | null> {
  try {
    const categories = await apiFetch<SkillCategoryResponse>(
      "/dropdowns/skillcategories",
    );
    return categories.map(({ name }) => name.trim()).filter(Boolean);
  } catch {
    return null;
  }
}
