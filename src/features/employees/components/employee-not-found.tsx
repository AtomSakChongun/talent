"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import { useLocale } from "@/stores/locale-store";

export function EmployeeNotFound() {
  const { t } = useLocale();
  return (
    <div className="card empty-state">
      <div className="empty-icon">
        <Icon name="users" />
      </div>
      <h2>{t("notFound.title")}</h2>
      <p>{t("notFound.body")}</p>
      <Link className="button secondary" href={paths.talent}>
        {t("common.backToTalent")}
      </Link>
    </div>
  );
}
