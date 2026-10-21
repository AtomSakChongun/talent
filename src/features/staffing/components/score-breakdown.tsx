import type { Match } from "../types";

const PARTS = [
  { key: "skills", label: "Skills", max: 65 },
  { key: "capacity", label: "Free time", max: 20 },
  { key: "experience", label: "Experience", max: 8 },
  { key: "role", label: "Role", max: 8 },
] as const;

// The score as a number plus the points behind it, instead of a bare ring.
export function ScoreBreakdown({ match }: { match: Match }) {
  const summary = PARTS.map(
    ({ key, label, max }) => `${label} ${match.parts[key]} of ${max}`,
  ).join(", ");

  return (
    <div className="score-breakdown">
      <strong>{match.score}</strong>
      <span className="score-unit">match</span>
      <span className="score-bar" role="img" aria-label={summary}>
        {PARTS.map(({ key, label }) =>
          match.parts[key] ? (
            <i
              key={key}
              className={`part-${key}`}
              style={{ width: `${match.parts[key]}%` }}
              title={`${label}: ${match.parts[key]}`}
            />
          ) : null,
        )}
      </span>
    </div>
  );
}

export function ScoreLegend() {
  return (
    <p className="score-legend">
      Score =
      {PARTS.map(({ key, label, max }) => (
        <span key={key}>
          <i className={`part-${key}`} aria-hidden="true" />
          {label} <small>/{max}</small>
        </span>
      ))}
    </p>
  );
}
