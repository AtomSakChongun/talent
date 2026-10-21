import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";

export function EmployeeNotFound() {
  return (
    <div className="card empty-state">
      <div className="empty-icon">
        <Icon name="users" />
      </div>
      <h2>Employee not found</h2>
      <p>
        They may have been added in another session. People are kept in memory
        until a backend is connected.
      </p>
      <Link className="button secondary" href={paths.talent}>
        Back to talent profiles
      </Link>
    </div>
  );
}
