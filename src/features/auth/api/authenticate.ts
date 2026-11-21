import { ROLE_BY_ID } from "@/config/auth";
import { ApiError, apiFetch } from "@/lib/api-client";
import type { SessionUser } from "@/types/models";

type LoginResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

type TokenClaims = {
  email: string;
  user_id: string;
  role_id: number;
  exp: number;
  iat: number;
};

export type AuthResult = {
  user: SessionUser;
  accessToken: string;
  expiresIn: number;
};

function readClaims(token: string): TokenClaims {
  const body = token.split(".")[1] ?? "";
  const json = Buffer.from(body, "base64url").toString("utf8");
  return JSON.parse(json) as TokenClaims;
}

function nameFromEmail(email: string) {
  return email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

/** Returns null for wrong credentials; throws if the API can't be reached. */
export async function authenticate(
  email: string,
  password: string,
): Promise<AuthResult | null> {
  let response: LoginResponse;
  try {
    response = await apiFetch<LoginResponse>("/users/login", {
      method: "POST",
      auth: false,
      body: { email: email.trim().toLowerCase(), password },
    });
  } catch (error) {
    if (
      error instanceof ApiError &&
      [400, 401, 403, 404].includes(error.status)
    ) {
      return null;
    }
    throw error;
  }

  const claims = readClaims(response.access_token);
  const name = nameFromEmail(claims.email);
  const [first = "", last = ""] = name.split(" ");
  const userId = Number(claims.user_id);

  return {
    accessToken: response.access_token,
    expiresIn: response.expires_in,
    user: {
      email: claims.email,
      name,
      initials: (first[0] ?? "?").toUpperCase() + (last[0] ?? "").toUpperCase(),
      title: "",
      role: ROLE_BY_ID[claims.role_id] ?? "Employee",
      employeeId: Number.isFinite(userId) ? userId : null,
    },
  };
}
