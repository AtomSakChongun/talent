import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddEmployee } from "@/features/employees/components/add-employee";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Add employee" };

export default async function NewEmployeePage() {
  const user = await getSession();
  if (user?.role !== "Manager") notFound();
  return <AddEmployee />;
}
