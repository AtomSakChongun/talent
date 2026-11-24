import type { SessionUser } from "@/types/models";

// Signed (not encrypted) session tokens: payload.signature, both base64url.
// Uses Web Crypto so the same code runs in the proxy and on the server.

type Payload = SessionUser & { exp: number };

const encoder = new TextEncoder();

function secret() {
  // Set SESSION_SECRET in production. The fallback only keeps local demos
  // working and must never be relied on.
  return process.env.SESSION_SECRET ?? "talentmatch-dev-only-secret";
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function key() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSession(user: SessionUser, ttlSeconds: number) {
  const payload: Payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await key(),
    encoder.encode(body),
  );
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySession(
  token: string | undefined,
): Promise<SessionUser | null> {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await key(),
      fromBase64Url(signature),
      encoder.encode(body),
    );
    if (!valid) return null;
    const payload = JSON.parse(
      new TextDecoder().decode(fromBase64Url(body)),
    ) as Payload;
    if (payload.exp < Date.now() / 1000) return null;
    return {
      email: payload.email,
      name: payload.name,
      initials: payload.initials,
      title: payload.title,
      role: payload.role,
      employeeId: payload.employeeId,
      expiresAt: payload.exp,
    };
  } catch {
    return null;
  }
}
