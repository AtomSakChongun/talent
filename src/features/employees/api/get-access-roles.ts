import { ROLE_BY_ID } from "@/config/auth";
import { apiFetch } from "@/lib/api-client";
import type { AccessRoleOption } from "../types";

type RoleResponse = {
  id: number;
  name: string;
}[];

export async function getAccessRoles(): Promise<AccessRoleOption[] | null> {
  try {
    const roles = await apiFetch<RoleResponse>("/dropdowns/roles");
    return roles.flatMap(({ id, name }) => {
      const value = ROLE_BY_ID[id];
      return value ? [{ id, value, label: name.trim() }] : [];
    });
  } catch {
    return null;
  }
}
