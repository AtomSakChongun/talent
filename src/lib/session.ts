import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from "@/config/auth";
import type { SessionUser } from "@/types/models";
import { signSession, verifySession } from "./session-token";

// Server-only helpers around the session cookies.

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

export async function getSession() {
  await connection();
  const cookieStore = await cookies();
  return verifySession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function getAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

/**
 * Stores the signed user cookie and the backend's access token. Both expire
 * together, when the token does.
 */
export async function createSession(
  user: SessionUser,
  { accessToken, expiresIn }: { accessToken: string; expiresIn: number },
) {
  const ttl = expiresIn > 0 ? expiresIn : SESSION_TTL_SECONDS;
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    await signSession(user, ttl),
    cookieOptions(ttl),
  );
  cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, cookieOptions(ttl));
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
}
