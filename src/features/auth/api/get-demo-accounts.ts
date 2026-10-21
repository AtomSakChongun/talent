import { accounts, DEMO_PASSWORD } from "@/lib/mock-db";

export async function getDemoAccounts() {
  return {
    password: DEMO_PASSWORD,
    accounts: accounts.map(({ email, name, role }) => ({ email, name, role })),
  };
}
