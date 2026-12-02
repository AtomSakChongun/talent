export type UserRole = "Manager" | "Lead" | "Employee";

export const USER_ROLES: UserRole[] = ["Employee", "Lead", "Manager"];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  Employee: "Employee",
  Lead: "Team lead",
  Manager: "Manager",
};

export type AvatarColor =
  "mint" | "blue" | "violet" | "amber" | "rose" | "cyan";

export type EmployeeLevel = "Junior" | "Mid-level" | "Senior" | "Lead";

export const EMPLOYEE_LEVELS: EmployeeLevel[] = [
  "Junior",
  "Mid-level",
  "Senior",
  "Lead",
];

// shortcut: fixed list, no /dropdowns endpoint yet; load it from the backend once there is one.
export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Intern",
] as const;

export type Employee = {
  id: number;
  /** Company employee ID, e.g. "TM-0005"; empty for people created before it existed. */
  employeeCode?: string;
  /** e.g. "Full-time"; kept as the backend's text so new types still show. */
  employment?: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  level: EmployeeLevel;
  experience: number;
  skills: string[];
  goal: string;
  color: AvatarColor;
  accessRole: UserRole;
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
  /** Primary role: the job position's name. */
  role: string;
  jobPositionId: number;
  /** Decided by the backend; never worked out here. */
  status: ProjectStatus;
  priority: ProjectPriority;
  ownerId: number;
  /** Zero once the project ends: accepted people become completed. */
  acceptedCount: number;
  pendingCount: number;
  endedAt?: string;
};

/** What a lead fills in; everything else on a project is the backend's. */
export type ProjectInput = Pick<
  Project,
  | "name"
  | "client"
  | "description"
  | "skills"
  | "jobPositionId"
  | "teamSize"
  | "priority"
>;

export type Person = Pick<Employee, "name" | "initials" | "color">;

// Lifecycle after the lead sends the request. "Shortlisted" and "Confirmed"
// stay local to the lead's draft until they finalize. Ending a project turns
// Accepted into Completed and cancels requests nobody answered.
export type AssignmentStatus =
  "Pending" | "Accepted" | "Declined" | "Completed" | "Cancelled";

export type Assignment = {
  id: number;
  projectId: number;
  employeeId: number;
  status: AssignmentStatus;
  message: string;
  /** Match score when the person was invited. */
  matchScore: number | null;
  requestedBy: Person;
  requestedAt: string;
  respondedAt?: string;
  /** Optional note the employee leaves when declining. */
  declineReason?: string;
  completedAt?: string;
};

export type InviteInput = {
  employeeId: number;
  message: string;
  matchScore: number;
};

/** An employee's answer; Pending clears it so they can choose again. */
export type AssignmentAnswer = Extract<
  AssignmentStatus,
  "Accepted" | "Declined" | "Pending"
>;

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export const SKILL_LEVELS: SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

export type EmployeeSkill = {
  /** The backend's skill matrix id; missing until the backend has saved it. */
  matrixId?: number;
  name: string;
  category: string;
  level: SkillLevel;
  /** Confirmed by a team lead or manager. */
  verified: boolean;
  /** The person is actively growing this skill. */
  goal: boolean;
};

// An employee's ask to raise one of their skills, answered by their team
// lead (or a manager). Statuses mirror the backend's pending/approved/declined.
export type SkillRequestStatus = "Pending" | "Approved" | "Declined";

export type SkillRequest = {
  id: number;
  skillMatrixId: number;
  employeeId: number;
  skill: string;
  from: SkillLevel;
  to: SkillLevel;
  status: SkillRequestStatus;
  requestedAt: string;
  respondedAt?: string;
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
  /** When this sign-in ends (epoch seconds); differs between sign-ins. */
  expiresAt?: number;
};
