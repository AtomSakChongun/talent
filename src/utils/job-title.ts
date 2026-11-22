// GET /users/ doesn't send a job position yet, so some people have none.
export function jobTitleOf(role: string) {
  return role.trim() || "—";
}
