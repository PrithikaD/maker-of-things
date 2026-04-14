// ─── Root Layout ──────────────────────────────────────────────────────────
// In Next.js App Router, layout.tsx is the persistent shell that wraps
// every page in this directory. The ROOT layout (app/layout.tsx) is special:
//   - It must export the <html> and <body> tags — nowhere else can do this
//   - It renders once and stays mounted across page navigations
//   - All child pages are injected where {children} appears

import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";

import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Maker of Things",
  description: "A curated newsletter of startups worth knowing.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${dmSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
