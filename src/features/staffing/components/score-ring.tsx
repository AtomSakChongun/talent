import type { CSSProperties } from "react";

export function ScoreRing({ score }: { score: number }) {
  return (
    <div className="score-wrap">
      <div
        className="score-ring"
        style={{ "--score": `${score * 3.6}deg` } as CSSProperties}
      >
        <span>{score}</span>
      </div>
      <small>Match score</small>
    </div>
  );
}
