import { redirect } from "next/navigation";
import { homeFor, paths } from "@/config/paths";
import { getSession } from "@/lib/session";

export default async function Home() {
  const user = await getSession();
  redirect(user ? homeFor(user.role) : paths.login);
}
