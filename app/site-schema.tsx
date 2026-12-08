import { locales, messages, type Locale } from "./copy";
import { localeUrl, pageDetails } from "./site";

export function SiteSchema({ locale }: { locale: Locale }) {
  const home = localeUrl("ru");
  const organization = home + "#organization";
  const website = home + "#website";
  const { url, title, description, language } = pageDetails(locale);
  const index = locales.indexOf(locale);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: "Forma Web",
        url: home,
        areaServed: { "@type": "Country", name: "Moldova" },
      },
      {
        "@type": "WebSite",
        "@id": website,
        name: "Forma Web",
        url: home,
        publisher: { "@id": organization },
        inLanguage: ["ru", "ro-MD", "en"],
      },
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: title,
        description,
        inLanguage: language,
        isPartOf: { "@id": website },
        about: (["showcase", "booking"] as const).map(key => ({
          "@type": "Service",
          name: messages[key][index],
          provider: { "@id": organization },
          areaServed: { "@type": "Country", name: "Moldova" },
        })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
