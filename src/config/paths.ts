export const paths = {
  dashboard: "/dashboard",
  talent: "/talent",
  employee: (id: number) => `/talent/${id}`,
  employeeSkills: (id: number) => `/talent/${id}/skills`,
  myProfile: "/my-profile",
  myAssignments: "/my-assignments",
  projects: "/projects",
  project: (id: number) => `/projects/${id}`,
  matching: "/matching",
  assignments: "/assignments",
};
