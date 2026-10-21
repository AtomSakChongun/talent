import type { Employee } from "@/types/models";

export function Avatar({
  employee,
  small = false,
}: {
  employee: Pick<Employee, "initials" | "color">;
  small?: boolean;
}) {
  return (
    <div
      className={`avatar avatar-${employee.color} ${small ? "avatar-small" : ""}`}
    >
      {employee.initials}
    </div>
  );
}
