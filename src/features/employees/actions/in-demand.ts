"use server";

import type { ActionResult } from "@/types/action-result";
import { runAction } from "@/utils/run-action";
import {
  getInDemandSkills,
  type InDemandSkill,
} from "../api/get-in-demand-skills";

// The token lives in an httpOnly cookie, so the box loads through here.
export async function inDemandSkillsAction(
  userId: number,
): Promise<ActionResult<InDemandSkill[]>> {
  return runAction(() => getInDemandSkills(userId), "action.loadInDemand");
}
