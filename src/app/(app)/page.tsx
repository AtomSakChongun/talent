import { redirect } from "next/navigation";
import { homeFor, paths } from "@/config/paths";
import { getSession } from "@/lib/session";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export default async function Home() {
  const user = await getSession();
  redirect(user ? homeFor(user.role) : paths.login);
}
