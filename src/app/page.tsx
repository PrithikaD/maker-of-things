// ─── Homepage ─────────────────────────────────────────────────────────────
// This is the main newsletter page — a scrollable list of every startup,
// one entry per row, in the style of readsomethingwonderful.com.
//
// Because there is no "use client" directive at the top, this is a
// Server Component. It runs entirely on the server at request time,
// fetches data from Notion directly, and ships only HTML to the browser.
// No JavaScript bundle is sent for this component itself.

// getStartups talks to Notion and returns a Startup[] array
import { getStartups } from "../lib/startups";

// StartupCard is the newsletter row component — one per startup
import StartupCard from "../components/StartupCard";

// ─── Page component ───────────────────────────────────────────────────────
// async lets us use await inside — we need it to wait for the Notion response
export default async function HomePage() {
  // Fetch all startup rows from the Notion database.
  // This runs on the server before the page is sent to the browser.
  // If Notion is slow, the user waits here (you can add a loading.tsx for a skeleton).
  const startups = await getStartups();

  return (
    /*
      min-h-screen → page is at least as tall as the viewport
      bg-cream     → our custom off-white background (defined in globals.css @theme)
    */
    <main className="min-h-screen bg-cream">

      {/* ── Centered content container ──────────────────────────────────── */}
      {/*
        max-w-5xl   → caps content width at ~1024px so lines don't get too long
        mx-auto     → centers the container horizontally
        px-6        → horizontal padding (24px) so content doesn't touch screen edges
        py-16       → vertical padding (64px) top and bottom
      */}
      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* ── Site header ───────────────────────────────────────────────── */}
        <header className="mb-16">
          {/*
            font-serif   → Georgia serif for the masthead title
            text-4xl     → 2.25rem — large enough to feel like a publication
            font-bold    → heavy weight
            tracking-tight → slightly tighter letter spacing for large type
          */}
          <h1 className="font-serif text-4xl font-bold tracking-tight">
            Maker of Things
          </h1>

          {/*
            mt-3         → 12px gap between title and tagline
            text-muted   → secondary gray color
            text-base    → standard body size
          */}
          <p className="mt-3 text-muted text-base">
            A curated look at startups worth knowing — what they do, how they
            work, and who built them.
          </p>

          {/* Thin horizontal rule below the header */}
          {/*
            mt-8         → 32px gap before the rule
            border-t     → top border (acts as a horizontal line)
            border-rule  → our custom thin rule color
          */}
          <div className="mt-8 border-t border-rule" />
        </header>

        {/* ── Startup list ──────────────────────────────────────────────── */}
        {startups.length === 0 ? (
          // Empty state — shown if Notion returned no rows
          // (usually means the database is empty or the env vars are wrong)
          <p className="text-muted font-mono text-sm">
            No startups found. Check that NOTION_DATABASE_ID is correct and the
            database has rows.
          </p>
        ) : (
          /*
            We wrap all the cards in a <section> for semantic grouping.
            Each StartupCard renders its own <article> with a bottom border,
            so no extra spacing wrapper is needed here.
          */
          <section>
            {startups.map((startup, i) => (
              /*
                key={startup.id} → React uses Notion's unique page ID to track
                                    which row is which during re-renders.
                                    Never use the array index as a key if the
                                    list could be reordered.

                index={i + 1}    → convert 0-based array index to 1-based
                                    issue number ("01", "02", ...)
              */
              <StartupCard key={startup.id} startup={startup} index={i + 1} />
            ))}
          </section>
        )}

        {/* ── Footer ────────────────────────────────────────────────────── */}
        <footer className="mt-16 pt-8 border-t border-rule">
          <p className="text-xs text-muted font-mono">
            {/* Show the total count of entries */}
            {startups.length} {startups.length === 1 ? "startup" : "startups"}{" "}
            · data from Notion
          </p>
        </footer>
      </div>
    </main>
  );
}
