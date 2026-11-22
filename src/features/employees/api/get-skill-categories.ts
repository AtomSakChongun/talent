import { apiFetch } from "@/lib/api-client";

export type SkillCategoryOption = { id: number; name: string };

export async function getSkillCategories(): Promise<
  SkillCategoryOption[] | null
> {
  try {
    const categories = await apiFetch<SkillCategoryOption[]>(
      "/dropdowns/skillcategories",
    );
    return categories
      .map(({ id, name }) => ({ id, name: name.trim() }))
      .filter(({ name }) => name);
  } catch {
    return null;
  }
}
