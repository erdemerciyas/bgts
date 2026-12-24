import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import GlobalBreadcrumb from "@/components/layout/GlobalBreadcrumb";
import SiteChrome from "@/components/layout/SiteChrome";
import { OrganizationStructuredData, WebSiteStructuredData, LocalBusinessStructuredData } from "@/components/seo/StructuredData";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { GoogleAnalyticsPageView } from "@/components/analytics/GoogleAnalyticsPageView";
import CookieConsent from "@/components/cookies/CookieConsent";
import { buildAlternates, buildOgUrl, ogLocale, SITE_URL } from "@/lib/seo";
import { getDictionary } from "@/get-dictionary";
import { dictionaryKey, htmlLang, i18n, type Locale } from "@/i18n-config";
import InquiryWidget from "@/components/inquiry/InquiryWidget";
import LifeDrawer from "@/components/life/LifeDrawer";
import LifeHero from "@/components/life/LifeHero";
import LifeBento from "@/components/life/LifeBento";

export function generateStaticParams() {
  return i18n.locales.map((lang) => ({ lang }));
}

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  const isTr = locale === "tr";

  const title = "BGTS - BilgeAdam Technology & Software";
  const descriptionTr =
    "1997'den bu yana kritik sistemler geliştiren ve yöneten teknoloji ortağınız.";
  const descriptionEn =
    "Technology partner building and operating critical systems since 1997.";
  const description = isTr ? descriptionTr : descriptionEn;
  const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: "%s",
      default: "BGTS - BilgeAdam Technology & Software",
    },
    description,
    keywords: isTr
      ? ["yazılım geliştirme", "devops", "yönetilen hizmetler", "teknoloji danışmanlığı", "dijital dönüşüm", "finans", "savunma", "perakende", "telekom"]
      : ["software development", "devops", "managed services", "technology consulting", "digital transformation", "finance", "defense", "retail", "telecom"],
    authors: [{ name: "BGTS" }],
    creator: "BGTS",
    alternates: buildAlternates("/", locale),
    openGraph: {
      type: "website",
      locale: ogLocale(locale),
      alternateLocale: i18n.locales.filter(l => l !== locale).map(l => ogLocale(l)),
      url: buildOgUrl("/", locale),
      title,
      description,
      siteName: "BGTS",
      images: [
        {
          url: "/BGTS_logo.png",
          width: 1200,
          height: 630,
          alt: "BGTS - BilgeAdam Technology & Software",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/BGTS_logo.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.png", type: "image/png" },
        { url: "/icon.png", type: "image/png", sizes: "192x192" },
      ],
      apple: "/icon.png",
    },
    manifest: "/manifest.webmanifest",
    ...(gscVerification
      ? { verification: { google: gscVerification } }
      : {}),
  };
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const params = await props.params;
  const { children } = props;
  
  // Wait for the translation dictionary
  const dict = await getDictionary(params.lang as Locale);

  return (
    // Font degiskenleri :root'ta (html) tanimli olmali; @theme icindeki
    // --font-sans: var(--font-inter) ancak o zaman cozulur.
    <html
      lang={htmlLang(params.lang as Locale)}
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <OrganizationStructuredData locale={params.lang as Locale} />
        <LocalBusinessStructuredData />
        <WebSiteStructuredData locale={params.lang as Locale} />
      </head>
      <body className="font-sans antialiased text-[#212121] bg-white">
        <SiteChrome
          header={<Header dict={dict.header} />}
          breadcrumb={<GlobalBreadcrumb />}
          footer={<Footer dict={dict.footer} legal={dict.legal.common} lang={params.lang} />}
          sideTab={
            <LifeDrawer label={dict.life.title} closeLabel={dict.life.close}>
              <LifeHero compact as="h2" title={dict.life.title} tagline={dict.life.tagline} />
              <div className="p-3 md:p-4">
                <LifeBento compact lang={params.lang} items={dict.life.items} headingAs="h3" />
              </div>
            </LifeDrawer>
          }
        >
          {children}
        </SiteChrome>
        <CookieConsent dict={dict.cookies} />
        {process.env.INQUIRY_BOT_API_URL && (
          <InquiryWidget lang={dictionaryKey(params.lang as Locale)} dict={dict.inquiryBot} />
        )}
        <GoogleAnalytics />
        <Suspense fallback={null}>
          <GoogleAnalyticsPageView />
        </Suspense>
      </body>
    </html>
  );
}
