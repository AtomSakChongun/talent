import { Icon, type IconName } from "@/components/ui/icon";

export function MetricCard({
  label,
  value,
  note,
  icon,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  icon: IconName;
  tone: "mint" | "blue" | "violet" | "amber";
}) {
  return (
    <div className="card metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon name={icon} size={20} />
      </div>
      <div className="metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}
