import Image from "next/image";
import logo from "@/assets/brand/sirisoft-logo.png";

// Sirisoft's logo with the tool's name under it. The logo's wordmark is
// white, so this only goes on dark surfaces (sidebar, sign-in panel).
export function Brand({ priority = false }: { priority?: boolean }) {
  return (
    <div className="brand">
      <Image
        className="brand-logo"
        src={logo}
        alt="Sirisoft Public Company Limited"
        priority={priority}
        sizes="176px"
      />
      <span className="brand-product">TalentMatch</span>
    </div>
  );
}
