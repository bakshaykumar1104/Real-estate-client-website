import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/noto-sans-telugu/400.css";
import "@fontsource/noto-sans-telugu/500.css";
import "@fontsource/noto-sans-telugu/600.css";
import "@fontsource/noto-sans-telugu/700.css";
import { BRAND_CONFIG } from "@/config/brand";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getRuntimeModeInfo, getWebsiteSettings } from "@/lib/db/repository";
import { PlatformProvider } from "@/components/providers/PlatformProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ConsentAndDemoBanner } from "@/components/layout/ConsentAndDemoBanner";
import { ExtensionInterferenceBanner } from "@/components/layout/ExtensionInterferenceBanner";
import type { Language } from "@/types/domain";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND_CONFIG.BRAND_FULL_NAME} | Real Estate Consultancy in ${BRAND_CONFIG.PRIMARY_CITY}`,
    template: `%s | ${BRAND_CONFIG.BRAND_NAME}`,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
  },
  description:
    "Explore thoughtfully selected apartments, villas, independent houses, open plots, and commercial properties across Gajuwaka, Sheela Nagar, Lankelapalem, Anakapalli, Madhurawada, and Visakhapatnam.",
  keywords: [
    "AK Groups & Finance",
    "Visakhapatnam real estate",
    "Gajuwaka apartments",
    "Sheela Nagar flats",
    "Lankelapalem open plots",
    "Madhurawada villas",
    "Anakapalli independent houses",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: BRAND_CONFIG.BRAND_FULL_NAME,
    title: `${BRAND_CONFIG.BRAND_FULL_NAME} — ${BRAND_CONFIG.BRAND_TAGLINE}`,
    description: BRAND_CONFIG.HERO_DESCRIPTION,
    images: [
      {
        url: "/images/hero-architecture.webp",
        width: 1600,
        height: 900,
        alt: "Contemporary residential architecture in Visakhapatnam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.BRAND_FULL_NAME}`,
    description: BRAND_CONFIG.HERO_DESCRIPTION,
    images: ["/images/hero-architecture.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#123C32",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("akg_lang")?.value;
  const initialLang: Language = cookieLang === "te" ? "te" : "en";

  const [settings, sessionUser] = await Promise.all([
    getWebsiteSettings(),
    getCurrentSessionUser(),
  ]);
  const runtime = getRuntimeModeInfo();

  return (
    <html
      lang={initialLang}
      data-lang={initialLang}
      className="antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-[#F3F0E6] text-[#14251F]">
        <PlatformProvider
          initialLang={initialLang}
          initialUser={sessionUser}
          initialSettings={settings}
          isDemoMode={runtime.isDemoMode}
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[#123C32] focus:text-white focus:px-4 focus:py-2 focus:rounded-md"
          >
            Skip to main content
          </a>
          <ConsentAndDemoBanner />
          <ExtensionInterferenceBanner />
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </PlatformProvider>
      </body>
    </html>
  );
}
