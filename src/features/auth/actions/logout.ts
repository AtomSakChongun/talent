"use server";

import { redirect } from "next/navigation";
import { paths } from "@/config/paths";
import { deleteSession } from "@/lib/session";

export async function logout() {
  await deleteSession();
  redirect(paths.login);
}
