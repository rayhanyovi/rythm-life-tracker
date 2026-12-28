import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";

import { Providers } from "@/components/app/providers";
import { PwaRegister } from "@/components/pwa/pwa-register";

import "./globals.css";

const instrumentSans = Instrument_Sans({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-instrument",
});

export const metadata: Metadata = {
  applicationName: "Rythm",
  title: {
    default: "Rythm",
    template: "%s | Rythm",
  },
  description:
    "A calm tracker for the things you do every day, week and month.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Rythm",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  // Mirrors `--background` in globals.css; meta tags cannot read CSS variables.
  themeColor: "hsl(0 0% 100%)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={instrumentSans.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
