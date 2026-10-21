export function MetricCard({
  label,
  value,
  note,
  attention = false,
}: {
  label: string;
  value: string;
  note: string;
  /** Marks a count that needs someone to act. */
  attention?: boolean;
}) {
  return (
    <div className={`metric-card ${attention ? "attention" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
