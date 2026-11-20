// In-memory mock data. Replace with a real API client once the backend exists;
// features read this only through their own api/ functions.
import type {
  Assignment,
  SessionUser,
  Employee,
  EmployeeSkill,
  Project,
  SkillLevel,
} from "@/types/models";

// Who each role is "logged in" as until auth exists.
export const CURRENT_EMPLOYEE_ID = 1;
export const LEAD_ID = 7;
export const SOPHIA_ID = 8;
export const MANAGER_ID = 9;

export const employees: Employee[] = [
  {
    id: 1,
    firstName: "Maya",
    lastName: "Chen",
    name: "Maya Chen",
    email: "maya@sirisoft.co.th",
    initials: "MC",
    role: "Senior Frontend Engineer",
    level: "Senior",
    experience: 7,
    skills: ["React", "TypeScript", "Design Systems", "Node.js"],
    goal: "Grow technical leadership and mentoring",
    color: "mint",
    accessRole: "Employee",
    teamLeadId: LEAD_ID,
  },
  {
    id: 2,
    firstName: "Liam",
    lastName: "Foster",
    name: "Liam Foster",
    email: "liam@sirisoft.co.th",
    initials: "LF",
    role: "Full Stack Engineer",
    level: "Mid-level",
    experience: 5,
    skills: ["React", "Node.js", "PostgreSQL", "AWS"],
    goal: "Deepen cloud architecture expertise",
    color: "blue",
    accessRole: "Employee",
    teamLeadId: LEAD_ID,
  },
  {
    id: 3,
    firstName: "Sofia",
    lastName: "Patel",
    name: "Sofia Patel",
    email: "sofia@sirisoft.co.th",
    initials: "SP",
    role: "Product Designer",
    level: "Senior",
    experience: 6,
    skills: ["Figma", "UX Research", "Design Systems", "Prototyping"],
    goal: "Lead cross-functional discovery",
    color: "violet",
    accessRole: "Employee",
    teamLeadId: SOPHIA_ID,
  },
  {
    id: 4,
    firstName: "Noah",
    lastName: "Williams",
    name: "Noah Williams",
    email: "noah@sirisoft.co.th",
    initials: "NW",
    role: "Backend Engineer",
    level: "Senior",
    experience: 8,
    skills: ["Python", "Node.js", "PostgreSQL", "AWS"],
    goal: "Build expertise in ML infrastructure",
    color: "amber",
    accessRole: "Employee",
    teamLeadId: LEAD_ID,
  },
  {
    id: 5,
    firstName: "Ava",
    lastName: "Rodriguez",
    name: "Ava Rodriguez",
    email: "ava@sirisoft.co.th",
    initials: "AR",
    role: "QA Automation Engineer",
    level: "Mid-level",
    experience: 4,
    skills: ["Playwright", "TypeScript", "CI/CD", "API Testing"],
    goal: "Move into quality engineering leadership",
    color: "rose",
    accessRole: "Employee",
    teamLeadId: LEAD_ID,
  },
  {
    id: 6,
    firstName: "Ethan",
    lastName: "Brooks",
    name: "Ethan Brooks",
    email: "ethan@sirisoft.co.th",
    initials: "EB",
    role: "Mobile Engineer",
    level: "Mid-level",
    experience: 5,
    skills: ["React Native", "TypeScript", "iOS", "Firebase"],
    goal: "Strengthen native iOS development",
    color: "cyan",
    accessRole: "Employee",
    teamLeadId: SOPHIA_ID,
  },
  {
    id: 7,
    firstName: "Daniel",
    lastName: "Kim",
    name: "Daniel Kim",
    email: "daniel@sirisoft.co.th",
    initials: "DK",
    role: "Engineering Team Lead",
    level: "Lead",
    experience: 11,
    skills: ["React", "TypeScript", "Node.js", "Leadership"],
    goal: "Grow two engineers into tech leads this year",
    color: "blue",
    accessRole: "Lead",
    teamLeadId: LEAD_ID,
  },
  {
    id: SOPHIA_ID,
    firstName: "Sophia",
    lastName: "Bennett",
    name: "Sophia Bennett",
    email: "sophia@sirisoft.co.th",
    initials: "SB",
    role: "Product & Mobile Team Lead",
    level: "Lead",
    experience: 10,
    skills: ["Product Strategy", "Figma", "React Native", "Leadership"],
    goal: "Ship the mobile design system across every product team",
    color: "violet",
    accessRole: "Lead",
    teamLeadId: SOPHIA_ID,
  },
  {
    id: MANAGER_ID,
    firstName: "Olivia",
    lastName: "Hart",
    name: "Olivia Hart",
    email: "olivia@sirisoft.co.th",
    initials: "OH",
    role: "People Operations Manager",
    level: "Lead",
    experience: 14,
    skills: ["People Management", "Hiring", "Leadership"],
    goal: "Give every engineer a clear growth path by Q2",
    color: "mint",
    accessRole: "Manager",
    teamLeadId: null,
  },
];

const daniel = { name: "Daniel Kim", initials: "DK", color: "blue" } as const;
const sophia = {
  name: "Sophia Bennett",
  initials: "SB",
  color: "violet",
} as const;

export const projects: Project[] = [
  {
    id: 1,
    name: "GreenBank Customer Portal",
    client: "GreenBank",
    description:
      "Modern customer banking portal with secure account management.",
    skills: ["React", "TypeScript", "Node.js"],
    teamSize: 4,
    role: "Senior Frontend Engineer",
    status: "Matching",
    priority: "High",
  },
  {
    id: 2,
    name: "Pulse Mobile Refresh",
    client: "Pulse Health",
    description: "Rebuild the patient experience across iOS and Android.",
    skills: ["React Native", "TypeScript", "Firebase"],
    teamSize: 3,
    role: "Mobile Engineer",
    status: "Matching",
    priority: "Medium",
  },
  {
    id: 3,
    name: "Orion Data Platform",
    client: "Orion Labs",
    description: "Scalable analytics and data processing platform.",
    skills: ["Python", "PostgreSQL", "AWS"],
    teamSize: 3,
    role: "Backend Engineer",
    status: "Staffed",
    priority: "High",
  },
  {
    id: 4,
    name: "Member Mobile App",
    client: "Northwind Credit Union",
    description: "Member self-service app with card controls and statements.",
    skills: ["React Native", "Figma", "UX Research"],
    teamSize: 2,
    role: "Mobile Engineer",
    status: "Staffed",
    priority: "Medium",
  },
  {
    id: 5,
    name: "FinFlow Portal",
    client: "FinFlow",
    description: "Invoice and cash-flow portal for small businesses.",
    skills: ["React", "TypeScript", "Playwright"],
    teamSize: 3,
    role: "Frontend Engineer",
    status: "Completed",
    priority: "High",
    endedAt: "2025-04-30",
  },
  {
    id: 6,
    name: "Nexa Commerce",
    client: "Nexa Retail",
    description: "Storefront redesign and shared design system.",
    skills: ["React", "Design Systems", "Figma"],
    teamSize: 2,
    role: "Frontend Engineer",
    status: "Completed",
    priority: "Medium",
    endedAt: "2024-12-13",
  },
  {
    id: 7,
    name: "Pulse Analytics",
    client: "Pulse Health",
    description: "Clinical reporting pipeline and dashboards.",
    skills: ["Python", "PostgreSQL", "AWS"],
    teamSize: 2,
    role: "Backend Engineer",
    status: "Completed",
    priority: "Medium",
    endedAt: "2025-02-28",
  },
  {
    id: 8,
    name: "Care Connect",
    client: "CareFirst",
    description: "Appointment booking and reminders for clinics.",
    skills: ["Node.js", "API Testing", "React"],
    teamSize: 2,
    role: "Full Stack Engineer",
    status: "Completed",
    priority: "Low",
    endedAt: "2024-10-31",
  },
];

let nextId = 1;
const seed = (
  projectId: number,
  employeeId: number,
  status: Assignment["status"],
  requestedAt: string,
  completedAt?: string,
): Assignment => ({
  id: nextId++,
  projectId,
  employeeId,
  status,
  message: "",
  requestedBy: daniel,
  requestedAt,
  respondedAt: status === "Pending" ? undefined : requestedAt,
  completedAt,
});

export const assignments: Assignment[] = [
  {
    ...seed(1, 1, "Pending", "2025-05-20"),
    message:
      "Your React and TypeScript experience is a strong fit for the customer portal team.",
  },
  {
    ...seed(2, 1, "Pending", "2025-05-18"),
    message:
      "We’d like your support during the shared component migration and launch phase.",
    requestedBy: sophia,
  },
  // In progress
  seed(3, 4, "Accepted", "2025-05-12"),
  seed(3, 2, "Accepted", "2025-05-12"),
  seed(3, 5, "Accepted", "2025-05-14"),
  seed(4, 6, "Accepted", "2025-04-22"),
  seed(4, 3, "Accepted", "2025-04-22"),
  // Ended projects become each member's history
  seed(5, 1, "Completed", "2025-01-06", "2025-04-30"),
  seed(5, 5, "Completed", "2025-01-06", "2025-04-30"),
  seed(5, 7, "Completed", "2025-01-06", "2025-04-30"),
  seed(6, 1, "Completed", "2024-08-05", "2024-12-13"),
  seed(6, 3, "Completed", "2024-08-05", "2024-12-13"),
  seed(7, 2, "Completed", "2024-11-04", "2025-02-28"),
  seed(7, 4, "Completed", "2024-11-04", "2025-02-28"),
  seed(8, 2, "Completed", "2024-06-03", "2024-10-31"),
  seed(8, 5, "Completed", "2024-06-03", "2024-10-31"),
];

function categorize(name: string) {
  if (
    ["Figma", "UX Research", "Prototyping", "Design Systems"].includes(name)
  ) {
    return "Design";
  }
  if (["AWS", "Firebase", "CI/CD"].includes(name)) return "Cloud";
  if (
    ["Leadership", "People Management", "Hiring", "Product Strategy"].includes(
      name,
    )
  ) {
    return "Leadership";
  }
  return "Engineering";
}

const SEEDED_LEVELS: SkillLevel[] = [
  "Expert",
  "Expert",
  "Advanced",
  "Intermediate",
];

// Proficiency per person. Everyone's first skills are their strongest; the
// last one is what they're currently growing.
export const skillProfiles: Record<number, EmployeeSkill[]> =
  Object.fromEntries(
    employees.map((employee) => [
      employee.id,
      employee.skills.map((name, index) => ({
        name,
        category: categorize(name),
        level: SEEDED_LEVELS[Math.min(index, SEEDED_LEVELS.length - 1)],
        verified: index < 3,
        goal: index === employee.skills.length - 1,
      })),
    ]),
  );

// Demo sign-in accounts. Every account uses DEMO_PASSWORD until a real
// identity provider replaces this.
export const DEMO_PASSWORD = "talentmatch";

export const accounts: SessionUser[] = [
  {
    email: "olivia@sirisoft.co.th",
    name: "Olivia Hart",
    initials: "OH",
    title: "People Operations",
    role: "Manager",
    employeeId: null,
  },
  {
    email: "daniel@sirisoft.co.th",
    name: "Daniel Kim",
    initials: "DK",
    title: "Engineering Team Lead",
    role: "Lead",
    employeeId: LEAD_ID,
  },
  {
    email: "sophia@sirisoft.co.th",
    name: "Sophia Bennett",
    initials: "SB",
    title: "Product & Mobile Team Lead",
    role: "Lead",
    employeeId: SOPHIA_ID,
  },
  {
    email: "maya@sirisoft.co.th",
    name: "Maya Chen",
    initials: "MC",
    title: "Senior Frontend Engineer",
    role: "Employee",
    employeeId: CURRENT_EMPLOYEE_ID,
  },
];
