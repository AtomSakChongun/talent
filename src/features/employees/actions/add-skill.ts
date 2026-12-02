"use server";

import { ApiError } from "@/lib/api-client";
import { getTranslator } from "@/lib/locale";
import { getSession } from "@/lib/session";
import { createSkill } from "../api/create-skill";
import { getSkillCategories } from "../api/get-skill-categories";
import { getSkillsOf } from "../api/get-skill-profiles";

export type AddSkillResult =
  { ok: true; matrixId?: number } | { ok: false; message: string };

export async function addSkillAction(
  employeeId: number,
  name: string,
  category: string,
): Promise<AddSkillResult> {
  // Same rule as the Manage skills page: your own skills, or anyone's
  // when you're a team lead or manager.
  const user = await getSession();
  const t = await getTranslator();
  if (!user || (user.role === "Employee" && user.employeeId !== employeeId)) {
    return { ok: false, message: t("skills.err.cantChange") };
  }
  const skill = name.trim();
  if (!skill) return { ok: false, message: t("addSkill.enterName") };

  // The form holds the category's name; the backend wants its id.
  const categories = await getSkillCategories();
  if (categories === null) {
    return { ok: false, message: t("skills.err.loadCategories") };
  }
  const categoryId = categories.find(
    (item) => item.name.toLowerCase() === category.trim().toLowerCase(),
  )?.id;
  if (categoryId === undefined) {
    return { ok: false, message: t("skills.err.categoryList") };
  }

  try {
    await createSkill({
      name: skill,
      user_id: employeeId,
      category_id: categoryId,
    });
    // POST doesn't return the new id; read it back so the skill can be
    // used in requests without a reload.
    const saved = await getSkillsOf(employeeId);
    const matrixId = saved.find(
      (item) => item.name.toLowerCase() === skill.toLowerCase(),
    )?.matrixId;
    return { ok: true, matrixId };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      return { ok: false, message: t("err.offline") };
    }
    if (error.status === 401) {
      return { ok: false, message: t("err.expired") };
    }
    // The backend checks roles from the token; a role changed since sign-in
    // only counts after signing in again.
    if (error.status === 403) {
      return {
        ok: false,
        message: t("err.forbidden"),
      };
    }
    if (
      error.status === 404 &&
      (!error.detail || error.detail === "Not Found")
    ) {
      // The backend doesn't have the endpoint (not deployed or restarted).
      return {
        ok: false,
        message: t("skills.err.addUnavailable"),
      };
    }
    return {
      ok: false,
      message: error.detail
        ? t("err.failedDetail", {
            action: t("action.addSkill"),
            detail: error.detail,
          })
        : t("skills.err.addStatus", { status: error.status }),
    };
  }
}
