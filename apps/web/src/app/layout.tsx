import type { Metadata, Viewport } from "next";
import { site } from "@dkcn/content";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import localFont from "next/font/local";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";
import "./globals.css";

// Self-hosted (see fonts/README.md): no request to Google Fonts, and next/font
// sizes a fallback font to match, so text doesn't jump when the font arrives.
const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

const cormorant = localFont({
  src: "./fonts/CormorantGaramond-Variable.woff2",
  weight: "500 700",
  style: "normal",
  display: "swap",
  variable: "--font-cormorant",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} — ${site.motto}`, template: `%s · ${site.shortName}` },
  description: site.mission,
  openGraph: { siteName: site.name, type: "website", locale: "en_ZM" },
  twitter: { card: "summary_large_image" },
  applicationName: site.shortName,
};

export const viewport: Viewport = {
  themeColor: "#14110d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <RegisterServiceWorker />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
