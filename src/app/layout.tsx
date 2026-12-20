import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Inter, JetBrains_Mono } from "next/font/google";

import "./globals.css";

import { cn } from "@/utils/cn";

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

export const metadata: Metadata = {
  title: "POPULATION LABS — Global Population Growth Dashboard",
  description:
    "Interactive dark-mode global population growth dashboard powered by World Bank and ISO country metadata (1960–2024).",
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
