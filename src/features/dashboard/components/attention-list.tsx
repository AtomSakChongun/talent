"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import type { ProjectPriority } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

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
  const { t } = useLocale();
  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>{t("attention.title")}</h2>
          <p>{t("attention.lede")}</p>
        </div>
        <Link
          className="icon-button"
          aria-label={t("attention.open")}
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
                aria-label={t("priority.label", {
                  priority: t(`priority.${item.priority}`),
                })}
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
          <p className="attention-empty">{t("attention.empty")}</p>
        )}
      </div>
    </section>
  );
}
