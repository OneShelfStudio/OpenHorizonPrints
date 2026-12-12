import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.openhorizonprints.com"),
  title: "Open Horizon Prints | Skyline Jigsaw Puzzles & Digital Prints",
  description:
    "Original sunset, coastal, and skyline photography printed in the USA as jigsaw puzzles, blankets, calendars, beach towels, and instant digital downloads. Owned by Alaina Bedisee and built by Digital Dads LLC.",
  alternates: {
    canonical: "https://www.openhorizonprints.com",
  },
  openGraph: {
    title: "Open Horizon Prints | Skyline Jigsaw Puzzles & Digital Prints",
    description:
      "Original sunset, coastal, and skyline photography printed in the USA as jigsaw puzzles, blankets, calendars, beach towels, and instant digital downloads.",
    url: "https://www.openhorizonprints.com",
    siteName: "Open Horizon Prints",
    type: "website",
    images: [{ url: "/images/skyline/crimson-palm-horizon.webp" }],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/images/logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-cream text-slate-horizon font-sans antialiased selection:bg-terracotta/20 selection:text-slate-horizon">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
