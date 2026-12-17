"use client";

import type { Match } from "../types";
import { useLocale } from "@/stores/locale-store";

const PARTS = [
  { key: "skills", label: "score.skills", max: 60 },
  { key: "capacity", label: "score.free", max: 20 },
  { key: "experience", label: "score.experience", max: 10 },
  { key: "role", label: "score.role", max: 10 },
] as const;

// The score as a number plus the points behind it, instead of a bare ring.
export function ScoreBreakdown({ match }: { match: Match }) {
  const { t } = useLocale();
  const summary = PARTS.map(({ key, label, max }) =>
    t("score.part", { label: t(label), value: match.parts[key], max }),
  ).join(", ");

  return (
    <div className="score-breakdown">
      <strong>{match.score}</strong>
      <span className="score-unit">%</span>
      <span className="score-bar" role="img" aria-label={summary}>
        {PARTS.map(({ key, label }) =>
          match.parts[key] ? (
            <i
              key={key}
              className={`part-${key}`}
              style={{ width: `${match.parts[key]}%` }}
              title={`${t(label)}: ${match.parts[key]}`}
            />
          ) : null,
        )}
      </span>
    </div>
  );
}

export function ScoreLegend() {
  const { t } = useLocale();
  return (
    <p className="score-legend">
      {t("score.equals")}
      {PARTS.map(({ key, label, max }) => (
        <span key={key}>
          <i className={`part-${key}`} aria-hidden="true" />
          {t(label)} <small>/{max}</small>
        </span>
      ))}
    </p>
  );
}
