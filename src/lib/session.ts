import { cookies } from "next/headers";
import { connection } from "next/server";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/config/auth";
import type { SessionUser } from "@/types/models";
import { signSession, verifySession } from "./session-token";

// Server-only helpers around the session cookie.

export async function getSession() {
  await connection();
  const cookieStore = await cookies();
  return verifySession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function createSession(user: SessionUser) {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    await signSession(user, SESSION_TTL_SECONDS),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  );
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
