import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Thai } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { getLocale } from "@/lib/locale";
import { LocaleProvider } from "@/stores/locale-store";
import "./globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Noto Sans has no Thai glyphs; the browser falls back to this for them.
const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai"],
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
    <html lang="en" className={`${notoSans.variable} ${notoSansThai.variable}`}>
      <body>
        <Suspense>
          <Localized>{children}</Localized>
        </Suspense>
      </body>
    </html>
  );
}
