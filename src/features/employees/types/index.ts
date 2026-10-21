import type { EmployeeSkill } from "@/types/models";

// A skill row while it's being edited; the id keeps React keys stable.
export type ManagedSkill = EmployeeSkill & { id: number };
