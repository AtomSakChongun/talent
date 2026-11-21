import { ROLE_BY_ID } from "@/config/auth";
import { apiFetch } from "@/lib/api-client";
import type { AccessRoleOption } from "../types";

// GET /users/dropdown/roles → [{ "id": 1, "name": "Employee" }, ...]
type RoleResponse = {
  id: number;
  name: string;
}[];

export async function getAccessRoles(): Promise<AccessRoleOption[] | null> {
  try {
    const roles = await apiFetch<RoleResponse>("/users/dropdown/roles");
    // Ids the app doesn't know have no permissions behind them, so skip them.
    return roles.flatMap(({ id, name }) => {
      const value = ROLE_BY_ID[id];
      return value ? [{ id, value, label: name.trim() }] : [];
    });
  } catch {
    return null;
  }
}
