import { accounts, DEMO_PASSWORD } from "@/lib/mock-db";
import type { SessionUser } from "@/types/models";

// Mock credential check. Swap for the identity provider when it exists.
export async function authenticate(
  email: string,
  password: string,
): Promise<SessionUser | null> {
  const account = accounts.find(
    (item) => item.email === email.trim().toLowerCase(),
  );
  return account && password === DEMO_PASSWORD ? account : null;
}
