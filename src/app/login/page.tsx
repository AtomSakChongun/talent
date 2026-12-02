import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { homeFor } from "@/config/paths";
import { LoginForm } from "@/features/auth/components/login-form";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("login.title") };
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const user = await getSession();
  if (user) redirect(homeFor(user.role));

  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}
