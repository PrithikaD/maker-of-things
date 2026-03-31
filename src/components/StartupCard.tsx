// ─── StartupCard ──────────────────────────────────────────────────────────
// One newsletter row for a single startup.
//
// Layout (two-column, like readsomethingwonderful.com):
//
//   LEFT                        RIGHT
//   ─────────────────────────   ──────────────────────────────────────────
//   01                          What they do paragraph
//   Startup Name                Industry · How It Works
//   Founders / Raised / Stage   Competitors
//                               ─ embedded YouTube / Spotify / essay link ─
//
// The left column is the "card label" — the identity of the startup.
// The right column is the editorial content — the explanation and the media.

// No "use client" here — this is a Server Component (no hooks, no browser APIs).

import type { Startup } from "../types/startup";
import { youtubeEmbedUrl, spotifyEmbedUrl } from "../lib/startups";
import Link from "next/link";

type Props = {
  startup: Startup;
  index: number; // 1-based position in the list, displayed as "01", "02", etc.
};

export default function StartupCard({ startup, index }: Props) {
  // Convert raw Notion URLs into the /embed/ variants that iframes require
  const ytEmbed = youtubeEmbedUrl(startup.youtubeLink);
  const spEmbed = spotifyEmbedUrl(startup.spotifyLink);

  // Zero-pad the index: 1 → "01", 10 → "10"
  const issueNumber = String(index).padStart(2, "0");

  return (
    /*
      article — semantic HTML element for a self-contained piece of content

      border-b border-rule → thin bottom divider between rows
      py-12                → generous vertical breathing room
      grid grid-cols-1     → single column on mobile
      lg:grid-cols-[200px_1fr] → on large screens: fixed 200px left, rest goes to right
      gap-10               → space between the two columns
      items-start          → both columns align to the top
    */
    <article className="border-b border-rule py-12 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-10 items-start">

      {/* ── LEFT COLUMN: identity ─────────────────────────────────────── */}
      {/*
        This is the narrow "label" column — just enough to anchor the entry.
        It stays sticky while you scroll past long right-column content (on desktop).

        lg:sticky lg:top-12 → pins the left column to the top of the viewport
                               as the right column scrolls (desktop only)
      */}
      <div className="flex flex-col gap-2 lg:sticky lg:top-12">

        {/* Issue number — monospace, faint, wide-tracked */}
        <span className="font-mono text-xs text-muted tracking-widest uppercase">
          {issueNumber}
        </span>

        {/* Startup name — the headline, links to its detail page */}
        {/*
          font-serif    → Georgia serif — editorial feel
          text-xl       → 1.25rem, prominent but not oversized
          font-semibold → heavier weight
          leading-snug  → tighter line-height for multi-word names
          hover:underline → standard link affordance
        */}
        <Link
          href={`/startups/${startup.slug}`}
          className="font-serif text-xl font-semibold leading-snug hover:underline transition-colors"
        >
          {startup.name}
        </Link>

        {/* Stage badge — e.g. "Seed", "Series A" */}
        {startup.stage && (
          <span className="text-xs font-mono bg-rule rounded-full px-2.5 py-0.5 text-ink w-fit">
            {startup.stage}
          </span>
        )}

        {/* Founders */}
        {startup.founders.length > 0 && (
          <p className="text-xs text-muted leading-snug">
            {startup.founders.join(", ")}
          </p>
        )}

        {/* Amount raised */}
        {startup.amountRaised && (
          <p className="text-xs text-muted">{startup.amountRaised} raised</p>
        )}
      </div>

      {/* ── RIGHT COLUMN: editorial content + media ────────────────────── */}
      {/*
        flex flex-col gap-6 → stack all sections vertically with 24px gaps
      */}
      <div className="flex flex-col gap-6">

        {/* ── What They Do ──────────────────────────────────────────────── */}
        {startup.whatTheyDo && (
          /*
            text-base leading-relaxed → comfortable reading size and line-height
            No special color — this is the most important text, so it uses
            the default --color-ink.
          */
          <p className="text-base leading-relaxed">{startup.whatTheyDo}</p>
        )}

        {/* ── Industry tags ─────────────────────────────────────────────── */}
        {startup.industry.length > 0 && (
          /*
            flex flex-wrap gap-2 → pills flow left to right, wrapping as needed
          */
          <div className="flex flex-wrap gap-2">
            {startup.industry.map((tag) => (
              /*
                key={tag} → React uses this to identify which pill is which
                            during re-renders (must be unique within the list)
              */
              <span
                key={tag}
                className="text-xs font-mono border border-rule rounded-full px-3 py-0.5 text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* ── How It Works ──────────────────────────────────────────────── */}
        {startup.howItWorks && (
          <div className="flex flex-col gap-1">
            {/* Section label */}
            <p className="text-xs font-mono text-muted uppercase tracking-widest">
              How it works
            </p>
            {/* The explanation text */}
            <p className="text-sm leading-relaxed text-muted">
              {startup.howItWorks}
            </p>
          </div>
        )}

        {/* ── Competitors ───────────────────────────────────────────────── */}
        {startup.competitors.length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-xs font-mono text-muted uppercase tracking-widest">
              In the same space
            </p>
            {/* Competitors joined by a middot separator */}
            <p className="text-sm text-muted">
              {startup.competitors.join(" · ")}
            </p>
          </div>
        )}

        {/* ── Embedded media ────────────────────────────────────────────── */}
        {/* This section only renders if there is at least one media link */}
        {(ytEmbed || spEmbed || startup.essayLink) && (
          /*
            mt-2     → small top gap to separate editorial text from media
            flex flex-col gap-4 → stack YouTube above Spotify above essay link
          */
          <div className="mt-2 flex flex-col gap-4">

            {/* YouTube embed */}
            {ytEmbed && (
              /*
                aspect-video     → enforces 16:9 ratio (width ÷ height = 16/9)
                w-full           → stretches to fill the column
                rounded-lg       → slightly rounded corners
                overflow-hidden  → clips the iframe's corners to the rounded border
              */
              <div className="aspect-video w-full rounded-lg overflow-hidden">
                <iframe
                  src={ytEmbed}
                  title={`${startup.name} on YouTube`}
                  // allow= grants the specific browser permissions YouTube needs
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Spotify embed */}
            {spEmbed && (
              /*
                h-[152px] → Spotify's compact player is exactly 152px tall
              */
              <div className="w-full rounded-lg overflow-hidden h-[152px]">
                <iframe
                  src={spEmbed}
                  title={`${startup.name} on Spotify`}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy" // only load this iframe when it scrolls into view
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Essay link — plain text link */}
            {startup.essayLink && (
              <a
                href={startup.essayLink}
                target="_blank"           // open in a new tab
                rel="noopener noreferrer" // security: the new tab can't navigate this page
                className="text-sm underline text-muted hover:text-ink transition-colors"
              >
                Read essay →
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
