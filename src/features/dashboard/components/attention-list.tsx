import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import type { ProjectPriority } from "@/types/models";

export type AttentionItem = {
  projectId: number;
  name: string;
  need: string;
  due: string;
  priority: ProjectPriority;
};

export function AttentionList({
  items,
  onSelect,
}: {
  items: AttentionItem[];
  onSelect: (projectId: number) => void;
}) {
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Projects needing attention</h2>
          <p>Staffing decisions waiting for action</p>
        </div>
        <Link
          className="icon-button"
          aria-label="Open projects"
          href={paths.projects}
        >
          <Icon name="arrow" />
        </Link>
      </div>
      <div className="attention-list">
        {items.length ? (
          items.map((item) => (
            <Link
              className="attention-row"
              key={item.projectId}
              href={paths.project(item.projectId)}
              onClick={() => onSelect(item.projectId)}
            >
              <span
                className={`priority-dot ${item.priority.toLowerCase()}`}
                aria-label={`${item.priority} priority`}
              />
              <div>
                <strong>{item.name}</strong>
                <span>{item.need}</span>
              </div>
              <small>{item.due}</small>
              <Icon name="chevron" size={16} />
            </Link>
          ))
        ) : (
          <p className="attention-empty">
            Every project is fully staffed. New projects appear here until their
            team is complete.
          </p>
        )}
      </div>
    </section>
  );
}
