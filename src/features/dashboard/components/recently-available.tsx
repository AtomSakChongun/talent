import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { paths } from "@/config/paths";
import type { Employee } from "@/types/models";
import { jobTitleOf } from "@/utils/job-title";

export function RecentlyAvailable({
  people,
}: {
  people: { employee: Employee; projectCount: number }[];
}) {
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Free for new work</h2>
          <p>People on the fewest projects right now</p>
        </div>
      </div>
      <div className="people-list">
        {people.map(({ employee, projectCount }) => (
          <Link
            className="person-row"
            key={employee.id}
            href={paths.employee(employee.id)}
          >
            <Avatar employee={employee} small />
            <div>
              <strong>{employee.name}</strong>
              <span>{jobTitleOf(employee.role)}</span>
            </div>
            <div className="availability">
              <b>{projectCount ? projectCount : "Free"}</b>
              <span>
                {projectCount
                  ? projectCount === 1
                    ? "project"
                    : "projects"
                  : "no projects"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
