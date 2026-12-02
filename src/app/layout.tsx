import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { getLocale } from "@/lib/locale";
import { LocaleProvider } from "@/stores/locale-store";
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

async function Localized({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider initialLocale={await getLocale()}>
      {children}
    </LocaleProvider>
  );
}

// Pages read the session cookie, so everything streams inside Suspense.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body>
        <Suspense>
          <Localized>{children}</Localized>
        </Suspense>
      </body>
    </html>
  );
}
