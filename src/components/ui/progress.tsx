export function Progress({
  value,
  tone = "green",
}: {
  value: number;
  tone?: "green" | "amber" | "blue";
}) {
  return (
    <div className="progress">
      <span
        className={`progress-fill ${tone}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
