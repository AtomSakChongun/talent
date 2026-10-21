import Link from "next/link";
import { Icon } from "./icon";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="profile-back" href={href}>
      <Icon name="arrow" size={15} />
      {label}
    </Link>
  );
}
