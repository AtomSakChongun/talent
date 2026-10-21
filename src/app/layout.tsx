import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "TalentMatch", template: "%s · TalentMatch" },
  description: "Match the right people to the right projects.",
};

// Pages read the session cookie, so everything streams inside Suspense.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body>
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
