import type { Metadata } from "next";
import { getEmployee } from "@/features/employees/api/get-employee";
import { getProficiencies } from "@/features/employees/api/get-proficiencies";
import { getSkillCategories } from "@/features/employees/api/get-skill-categories";
import { ManageSkills } from "@/features/employees/components/manage-skills";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]/skills">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  return { title: employee ? `${employee.name} · Skills` : "Manage skills" };
}

export default async function EmployeeSkillsPage({
  params,
}: PageProps<"/talent/[id]/skills">) {
  const { id } = await params;
  const [categories, proficiencies] = await Promise.all([
    getSkillCategories(),
    getProficiencies(),
  ]);
  return (
    <ManageSkills
      employeeId={Number(id)}
      categories={categories?.map((category) => category.name) ?? null}
      proficiencies={proficiencies}
    />
  );
}
