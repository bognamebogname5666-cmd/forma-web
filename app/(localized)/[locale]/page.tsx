import { Studio } from "../../studio";

export default async function Page({ params }: { params: Promise<{ locale: "ro" | "en" }> }) {
  return <Studio initialLocale={(await params).locale} />;
}
