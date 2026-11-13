// The root layout wraps every page, like index.html plus AppComponent in Angular.
// It loads the fonts and the global CSS once.

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// next/font copies each file into the build and serves it from this site,
// so no request goes to Google Fonts. "variable" names a CSS variable that
// globals.css maps to font-sans, font-serif and font-mono.
const interTight = localFont({
  src: "../fonts/InterTight-Variable.woff2",
  variable: "--font-inter-tight",
  weight: "100 900",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "../fonts/InstrumentSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/InstrumentSerif-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetBrainsMono = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

// The site's own address. Link previews (LinkedIn, WhatsApp…) need full URLs
// for the share image, and metadataBase is what turns "/og.jpg" into one.
// Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the live domain, without https.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const title = "Hussein Oloyede · Computer Science Student";
const description =
  "Portfolio of Hussein Oloyede, a computer science student who designs the screen, then builds everything behind it.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // The picture and text shown when someone shares a link to the site.
  // public/og.jpg is written by scripts/build-hero-assets.py.
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Hussein Oloyede's 3D character on a white background" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f4f2ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${instrumentSerif.variable} ${jetBrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
