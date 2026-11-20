export type UserRole = "Manager" | "Lead" | "Employee";

export const USER_ROLES: UserRole[] = ["Employee", "Lead", "Manager"];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  Employee: "Employee",
  Lead: "Team lead",
  Manager: "Manager",
};

export type AvatarColor = "mint" | "blue" | "violet" | "amber" | "rose" | "cyan";

export type EmployeeLevel = "Junior" | "Mid-level" | "Senior" | "Lead";

export const EMPLOYEE_LEVELS: EmployeeLevel[] = [
  "Junior",
  "Mid-level",
  "Senior",
  "Lead",
];

export type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  /** "First Last", derived from firstName and lastName; never edited directly. */
  name: string;
  /** Company email; sign-in accounts use the same address. */
  email: string;
  initials: string;
  role: string;
  level: EmployeeLevel;
  experience: number;
  skills: string[];
  goal: string;
  color: AvatarColor;
  /** What they can see and do in TalentMatch (docs/REQUIREMENTS.md §2). */
  accessRole: UserRole;
  /**
   * The team lead this person reports to. A team lead points at themselves;
   * managers sit above teams and have none.
   */
  teamLeadId: number | null;
};

export type ProjectPriority = "High" | "Medium" | "Low";

// Projects have no planned dates: they run until a lead ends them.
export type ProjectStatus = "Draft" | "Matching" | "Staffed" | "Completed";

export type Project = {
  id: number;
  name: string;
  client: string;
  description: string;
  skills: string[];
  teamSize: number;
  role: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  endedAt?: string;
};

export type Person = Pick<Employee, "name" | "initials" | "color">;

// Lifecycle after the lead sends the request. "Shortlisted" and "Confirmed"
// stay local to the lead's draft until they finalize. Ending a project turns
// Accepted into Completed and cancels requests nobody answered.
export type AssignmentStatus =
  | "Pending"
  | "Accepted"
  | "Declined"
  | "Completed"
  | "Cancelled";

export type Assignment = {
  id: number;
  projectId: number;
  employeeId: number;
  status: AssignmentStatus;
  message: string;
  requestedBy: Person;
  requestedAt: string;
  respondedAt?: string;
  /** Optional note the employee leaves when declining. */
  declineReason?: string;
  completedAt?: string;
};

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export const SKILL_LEVELS: SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

export type EmployeeSkill = {
  name: string;
  category: string;
  level: SkillLevel;
  /** Confirmed by a team lead or manager. */
  verified: boolean;
  /** The person is actively growing this skill. */
  goal: boolean;
};

// Who is signed in. `employeeId` is empty for people who aren't staffable
// themselves, such as a People Operations manager.
export type SessionUser = {
  email: string;
  name: string;
  initials: string;
  title: string;
  role: UserRole;
  employeeId: number | null;
};
