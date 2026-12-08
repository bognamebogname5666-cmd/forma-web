import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { languages } from "../../site";
import { SiteDocument, siteMetadata } from "../../site-document";

type Params = Promise<{ locale: string }>;

async function getLocale(params: Params) {
  const { locale } = await params;
  return languages.find(language => language === locale) ?? notFound();
}

export const dynamicParams = false;

export function generateStaticParams() {
  return languages.map(locale => ({ locale }));
}

export async function generateMetadata({ params }: { params: Params }) {
  return siteMetadata(await getLocale(params));
}

export default async function Layout({ children, params }: { children: ReactNode; params: Params }) {
  return <SiteDocument locale={await getLocale(params)}>{children}</SiteDocument>;
}
