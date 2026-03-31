// ─── Root Layout ──────────────────────────────────────────────────────────
// In Next.js App Router, layout.tsx is the persistent shell that wraps
// every page in this directory. The ROOT layout (app/layout.tsx) is special:
//   - It must export the <html> and <body> tags — nowhere else can do this
//   - It renders once and stays mounted across page navigations
//   - All child pages are injected where {children} appears

// Import the Metadata type so TypeScript can check our metadata object shape
import type { Metadata } from "next";

// Import our global stylesheet — this is how Tailwind's utility classes
// get loaded into the browser. Without this import, no styles would apply.
import "./globals.css";

// ─── Page metadata ────────────────────────────────────────────────────────
// Next.js reads this exported object and turns it into <title> and <meta> tags
// in the HTML <head>. You never manually write <title> in the root layout.
export const metadata: Metadata = {
  title: "Maker of Things",
  description: "A curated newsletter of startups worth knowing.",
};

// ─── RootLayout component ─────────────────────────────────────────────────
// This is a Server Component by default (no "use client" at the top).
// Server Components run only on the server — they can't use hooks or browser APIs.
//
// Props:
//   children — whatever page or nested layout is currently being visited.
//              Next.js passes this automatically; you never call RootLayout yourself.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode; // ReactNode = anything React can render (JSX, string, null, etc.)
}) {
  return (
    // lang="en" tells browsers and screen readers this is an English page
    <html lang="en">
      {/*
        bg-cream   → sets background to our custom --color-cream (#f9f6f0) from globals.css
        text-ink   → sets default text color to our custom --color-ink (#1a1a1a)
        min-h-screen → makes the body at least as tall as the viewport
        antialiased  → a Tailwind class that smooths font rendering on most screens
      */}
      <body className="bg-cream text-ink min-h-screen antialiased">
        {/* children is the current page's content — injected here by Next.js */}
        {children}
      </body>
    </html>
  );
}
