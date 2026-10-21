import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/config/auth";
import { paths } from "@/config/paths";
import { verifySession } from "@/lib/session-token";

// Optimistic gate: only reads the signed cookie. The signed-in layout
// re-checks on the server.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === paths.login) return NextResponse.next();

  if (!user) {
    const url = new URL(paths.login, request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files such as the favicon.
  matcher: ["/((?!_next/static|_next/image|icon.png|favicon.ico).*)"],
};
