import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/shared/i18n";
import { requestLanguage } from "./language";
import { appMessages } from "./messages";
import "./fonts.css";
import "./tokens.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = appMessages.translator(await requestLanguage());
  return {
    title: t("site.name"),
    description: t("site.description"),
    applicationName: t("site.name"),
    referrer: "no-referrer",
    formatDetection: { telephone: false, address: false, email: false },
  };
}

// Zoom is never disabled: a person who needs a larger page must be able to have one.
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const language = await requestLanguage();
  return (
    <html lang={language}>
      <body>
        <LanguageProvider language={language}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
