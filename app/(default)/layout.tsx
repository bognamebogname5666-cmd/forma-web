import type { ReactNode } from "react";
import { SiteDocument, siteMetadata } from "../site-document";

export const metadata = siteMetadata("ru");

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="ru">{children}</SiteDocument>;
}
