import type { Metadata } from "next";
import { buildAlternates, buildOgUrl } from "@/lib/seo";
import type { Locale } from "@/i18n-config";

const PATH = "/services/devops-cloud";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  const isTr = locale === "tr";

  const title = isTr ? "DevOps & Cloud | BGTS" : "DevOps & Cloud | BGTS";
  const description = isTr
    ? "BGTS, geliştirmeden production'a uzanan yazılım teslimat zincirini CI/CD, konteyner ve bulut otomasyonuyla yönetir."
    : "BGTS automates the software delivery chain from development to production with CI/CD, containers and cloud automation.";

  return {
    title,
    description,
    alternates: buildAlternates(PATH, locale),
    openGraph: {
      title,
      description,
      url: buildOgUrl(PATH, locale),
    },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
