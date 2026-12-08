import { locales, messages, type Locale } from "./copy";

export const basePath = process.env.NEXT_PUBLIC_FORMA_BASE_PATH ?? "/forma-web";
const origin = "https://bognamebogname5666-cmd.github.io";
export const languages = ["ro", "en"] as const;

export function localePath(locale: Locale) {
  return basePath + (locale === "ru" ? "/" : "/" + locale + "/");
}

export function localeFromPath(path: string): Locale {
  return languages.find(locale => path === localePath(locale)) ?? "ru";
}

export function localeUrl(locale: Locale) {
  return origin + localePath(locale);
}

export const alternateUrls = {
  ru: localeUrl("ru"),
  "ro-MD": localeUrl("ro"),
  en: localeUrl("en"),
  "x-default": localeUrl("ru"),
};

export const shareImage = origin + basePath + "/assets/forma-web-share.jpg";

export function pageDetails(locale: Locale) {
  const index = locales.indexOf(locale);
  return {
    title: messages.pageTitle[index],
    description: messages.pageDescription[index],
    url: localeUrl(locale),
    ogLocale: { ru: "ru_MD", ro: "ro_MD", en: "en_US" }[locale],
    language: locale === "ro" ? "ro-MD" : locale,
  };
}
