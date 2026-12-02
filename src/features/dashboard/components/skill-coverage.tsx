"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { paths } from "@/config/paths";
import type { Employee } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

export function SkillCoverage({ employees }: { employees: Employee[] }) {
  const { t } = useLocale();
  const counts = new Map<string, number>();
  for (const employee of employees) {
    for (const skill of employee.skills) {
      counts.set(skill, (counts.get(skill) ?? 0) + 1);
    }
  }
  const skills = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([skill, count]) => ({
      skill,
      count,
      coverage: Math.round((count / employees.length) * 100),
    }));

  return (
    <section className="card skill-card">
      <div className="section-head">
        <div>
          <h2>{t("coverage.title")}</h2>
          <p>{t("coverage.lede")}</p>
        </div>
        <Link className="text-button" href={paths.talent}>
          {t("coverage.viewTalent")} <Icon name="arrow" size={15} />
        </Link>
      </div>
      <div className="skill-bars">
        {skills.map(({ skill, count, coverage }) => (
          <div className="skill-row" key={skill}>
            <div>
              <span>{skill}</span>
              <small>
                {t(count === 1 ? "common.people.one" : "common.people.other", {
                  count,
                })}
              </small>
            </div>
            <Progress value={coverage} />
          </div>
        ))}
      </div>
    </section>
  );
}
