import type { Metadata, Viewport } from "next";

import { IBM_Plex_Sans_Thai, Inter, JetBrains_Mono } from "next/font/google";

import {
  getSiteUrl,
  SITE_NAME,
  THEME_COLOR,
  SITE_TITLE_EN,
  SITE_KEYWORDS,
  SITE_DESCRIPTION_EN,
} from "@/lib/seo";
import { cn } from "@/utils/cn";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: THEME_COLOR,
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_TITLE_EN,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION_EN,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "data visualization",
  alternates: {
    canonical: "/",
    languages: {
      en: "/?lang=en",
      th: "/?lang=th",
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE_EN,
    description: SITE_DESCRIPTION_EN,
    url: "/",
    locale: "en_US",
    alternateLocale: ["th_TH"],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE_EN,
    description: SITE_DESCRIPTION_EN,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          inter.variable,
          ibmPlexSansThai.variable,
          jetbrainsMono.variable,
          "font-sans antialiased bg-[#0B1120] text-slate-100",
          "selection:bg-cyan-500/30 selection:text-cyan-100",
        )}
      >
        {children}
      </body>
    </html>
  );
}
