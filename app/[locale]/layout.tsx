import { notFound } from "next/navigation";
import { DM_Sans } from "next/font/google";
import type { Metadata } from "next";
import { SkipLink } from "@/components/layout/SkipLink";
import { HeaderWrapper } from "@/components/layout/HeaderWrapper";
import { Footer } from "@/components/layout/Footer";
import { ThemeProvider } from "@/lib/contexts/ThemeContext";
import { ToastProvider } from "@/lib/contexts/ToastContext";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { generateAuthorSchema } from "@/lib/structured-data/author";
import { generateOrganizationSchema } from "@/lib/structured-data/organization";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { siteConfig } from "@/config/site.config";
import "../globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  preload: true,
  fallback: ["system-ui", "sans-serif"],
});

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  return siteConfig.site.locales.map((locale) => ({
    locale,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return {};
  }

  const url = `${siteConfig.site.url}/${locale}`;

  return {
    metadataBase: new URL(siteConfig.site.url),
    icons: {
      icon: [
        { url: "/favicon_io/favicon.ico", type: "image/x-icon" },
        {
          url: "/favicon_io/favicon-16x16.webp",
          sizes: "16x16",
          type: "image/webp",
        },
        {
          url: "/favicon_io/favicon-32x32.webp",
          sizes: "32x32",
          type: "image/webp",
        },
      ],
      apple: [
        {
          url: "/favicon_io/apple-touch-icon.webp",
          sizes: "180x180",
          type: "image/webp",
        },
      ],
    },
    manifest: "/site.webmanifest",
    alternates: {
      canonical: url,
      languages: {
        en: `${siteConfig.site.url}/en`,
        fi: `${siteConfig.site.url}/fi`,
        "x-default": `${siteConfig.site.url}/${siteConfig.site.defaultLocale}`,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const authorSchema = generateAuthorSchema(typedLocale);
  const organizationSchema = generateOrganizationSchema(typedLocale);

  return (
    <html lang={locale} className={dmSans.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const storedTheme = localStorage.getItem('theme');
                const theme = storedTheme || 'dark';
                document.documentElement.setAttribute('data-theme', theme);
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(authorSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
      </head>
      <body className={dmSans.className}>
        <GoogleAnalytics />
        <div className="w-full">
          <ThemeProvider>
            <ToastProvider>
              <SkipLink />
              <HeaderWrapper locale={typedLocale} />
              <main id="main-content" className="min-h-screen">
                {children}
              </main>
              <Footer locale={typedLocale} />
            </ToastProvider>
          </ThemeProvider>
        </div>
      </body>
    </html>
  );
}
