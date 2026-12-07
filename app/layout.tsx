import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "./globals.css";

const assetBase = process.env.NEXT_PUBLIC_FORMA_BASE_PATH ?? "/forma-web";
export const metadata: Metadata = {
  title: "Forma Web — сайты для малого бизнеса в Молдове",
  description: "Forma Web — сайты для кафе и малого бизнеса в Молдове. Сравните форматы и подготовьте бриф.",
  robots: { index: false, follow: true },
  icons: { icon: assetBase + "/assets/favicon.png" },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
