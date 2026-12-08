export const paths = {
  login: "/login",
  dashboard: "/dashboard",
  talent: "/talent",
  newEmployee: "/talent/new",
  employee: (id: number) => `/talent/${id}`,
  editEmployee: (id: number) => `/talent/${id}/edit`,
  employeeSkills: (id: number) => `/talent/${id}/skills`,
  employeeResume: (id: number) => `/talent/${id}/resume`,
  myProfile: "/my-profile",
  myAssignments: "/my-assignments",
  projects: "/projects",
  project: (id: number) => `/projects/${id}`,
  editProject: (id: number) => `/projects/${id}/edit`,
  projectDocuments: (id: number) => `/projects/${id}/documents`,
  matching: "/matching",
  assignments: "/assignments",
};

// Where each role lands after signing in.
export function homeFor(role: "Manager" | "Lead" | "Employee") {
  return role === "Employee" ? paths.myAssignments : paths.dashboard;
}
