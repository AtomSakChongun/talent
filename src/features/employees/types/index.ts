import type {
  EmployeeLevel,
  EmployeeSkill,
  SkillLevel,
  UserRole,
} from "@/types/models";

// A skill row while it's being edited; the id keeps React keys stable.
export type ManagedSkill = EmployeeSkill & { id: number };

/** A team lead a new employee can report to, from the backend dropdown. */
export type TeamLeadOption = { id: number; name: string };

/** An access role from the backend dropdown, mapped to the app's role. */
export type AccessRoleOption = { id: number; value: UserRole; label: string };

/** A job position from the backend dropdown; stored by name on the employee. */
export type JobPositionOption = { id: number; name: string };

/** A skill proficiency from the backend dropdown, mapped to the app's level. */
export type ProficiencyOption = {
  id: number;
  value: SkillLevel;
  label: string;
};

/** A level from the backend dropdown, mapped to the app's level. */
export type LevelOption = { id: number; value: EmployeeLevel; label: string };

/** A field on the employee form that can show its own error message. */
export type EmployeeFormField =
  | "employeeCode"
  | "employment"
  | "firstName"
  | "lastName"
  | "email"
  | "role"
  | "password"
  | "accessRole"
  | "level"
  | "experience"
  | "teamLeadId";
