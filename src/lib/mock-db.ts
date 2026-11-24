// In-memory mock data. Replace with a real API client once the backend exists;
// features read this only through their own api/ functions.
import type { Employee, EmployeeSkill, SkillLevel } from "@/types/models";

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
