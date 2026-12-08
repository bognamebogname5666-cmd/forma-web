import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { Locale } from "./copy";
import { alternateUrls, basePath, pageDetails, shareImage } from "./site";
import "@fontsource-variable/inter";
import "./globals.css";

export function siteMetadata(locale: Locale): Metadata {
  const { title, description, url, ogLocale } = pageDetails(locale);
  const image = { url: shareImage, width: 1280, height: 960, alt: "Forma Web" };
  return {
    title,
    description,
    alternates: { canonical: url, languages: alternateUrls },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    icons: { icon: basePath + "/assets/favicon.png" },
    openGraph: { type: "website", siteName: "Forma Web", title, description, url, locale: ogLocale, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function SiteDocument({ children, locale }: { children: ReactNode; locale: Locale }) {
  return <html lang={pageDetails(locale).language}><body>{children}</body></html>;
}
