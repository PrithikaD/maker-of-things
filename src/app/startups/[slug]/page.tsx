// ─── Startup Detail Page ──────────────────────────────────────────────────
// Route: /startups/[slug]
//
// When a user clicks a startup name on the homepage, Next.js routes them here.
// The [slug] folder name tells Next.js this is a dynamic segment — the value
// in the URL (e.g. "acme-corp") is available via the params prop.
//
// This is a Server Component — it fetches from Notion on the server,
// then ships the rendered HTML to the browser.

// notFound() triggers Next.js's built-in 404 page when we can't find the startup
import { notFound } from "next/navigation";

// Our data fetching function — looks up one startup by its slug
import { getStartupBySlug, youtubeEmbedUrl, spotifyEmbedUrl } from "../../../lib/startups";

// Next.js v16: params is now a Promise — must be awaited
// The PageProps helper is globally available after running `next dev` or `next build`
export default async function StartupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Await the params promise to get the actual slug value
  // e.g. if the URL is /startups/acme-corp, slug = "acme-corp"
  const { slug } = await params;

  // Fetch the matching startup from Notion
  // Returns null if no startup has this slug
  const startup = await getStartupBySlug(slug);

  // If we got null back, render Next.js's 404 page
  // notFound() throws a special error that Next.js catches — nothing after it runs
  if (!startup) notFound();

  // Convert raw URLs to embeddable /embed/ URLs
  const ytEmbed = youtubeEmbedUrl(startup.youtubeLink);
  const spEmbed = spotifyEmbedUrl(startup.spotifyLink);

  return (
    <main className="min-h-screen bg-cream">
      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* ── Back navigation ─────────────────────────────────────────── */}
        {/*
          This is a plain anchor rather than Next.js Link because it's a
          "go back" affordance — we want a full navigation back to the list.
          text-muted hover:text-ink → subtle, gets darker on hover
        */}
        <a
          href="/"
          className="text-sm font-mono text-muted hover:text-ink transition-colors"
        >
          ← All startups
        </a>

        {/* ── Startup header ──────────────────────────────────────────── */}
        <header className="mt-8 mb-10">
          {/* Startup name as the page's main heading */}
          <h1 className="font-serif text-4xl font-bold tracking-tight leading-tight">
            {startup.name}
          </h1>

          {/* Stage + industry tags row */}
          {(startup.stage || startup.industry.length > 0) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {/* Stage badge */}
              {startup.stage && (
                <span className="text-xs font-mono bg-rule rounded-full px-3 py-0.5 text-ink">
                  {startup.stage}
                </span>
              )}
              {/* Industry pills */}
              {startup.industry.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-mono border border-rule rounded-full px-3 py-0.5 text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Meta row: founders and amount raised side by side */}
          {(startup.founders.length > 0 || startup.amountRaised) && (
            <div className="flex flex-wrap gap-6 mt-4 text-sm text-muted">
              {startup.founders.length > 0 && (
                <span>
                  <span className="font-semibold text-ink">Founded by </span>
                  {startup.founders.join(", ")}
                </span>
              )}
              {startup.amountRaised && (
                <span>
                  <span className="font-semibold text-ink">Raised </span>
                  {startup.amountRaised}
                </span>
              )}
            </div>
          )}

          {/* Horizontal rule below the header */}
          <div className="mt-8 border-t border-rule" />
        </header>

        {/* ── What They Do ──────────────────────────────────────────────── */}
        {startup.whatTheyDo && (
          <section className="mb-8">
            <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-2">
              What they do
            </h2>
            {/*
              text-lg leading-relaxed → slightly larger than body text,
                                        comfortable line-height for reading
            */}
            <p className="text-lg leading-relaxed">{startup.whatTheyDo}</p>
          </section>
        )}

        {/* ── How It Works ──────────────────────────────────────────────── */}
        {startup.howItWorks && (
          <section className="mb-8">
            <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-2">
              How it works
            </h2>
            <p className="text-base leading-relaxed text-muted">
              {startup.howItWorks}
            </p>
          </section>
        )}

        {/* ── Investors ─────────────────────────────────────────────────── */}
        {startup.investors.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-2">
              Investors
            </h2>
            <p className="text-base text-muted">{startup.investors.join(", ")}</p>
          </section>
        )}

        {/* ── Competitors ───────────────────────────────────────────────── */}
        {startup.competitors.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-2">
              In the same space
            </h2>
            <p className="text-base text-muted">
              {startup.competitors.join(" · ")}
            </p>
          </section>
        )}

        {/* ── Media ─────────────────────────────────────────────────────── */}
        {(ytEmbed || spEmbed || startup.essayLink) && (
          <section className="mt-10 flex flex-col gap-6">
            <h2 className="text-xs font-mono text-muted uppercase tracking-widest">
              Media
            </h2>

            {/* YouTube embed */}
            {ytEmbed && (
              <div className="aspect-video w-full rounded-lg overflow-hidden">
                <iframe
                  src={ytEmbed}
                  title={`${startup.name} on YouTube`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Spotify embed */}
            {spEmbed && (
              <div className="w-full rounded-lg overflow-hidden h-[152px]">
                <iframe
                  src={spEmbed}
                  title={`${startup.name} on Spotify`}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Essay link */}
            {startup.essayLink && (
              <a
                href={startup.essayLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline text-muted hover:text-ink transition-colors"
              >
                Read essay →
              </a>
            )}
          </section>
        )}

        {/* ── Footer ────────────────────────────────────────────────────── */}
        <footer className="mt-16 pt-8 border-t border-rule">
          <a
            href="/"
            className="text-xs font-mono text-muted hover:text-ink transition-colors"
          >
            ← Back to all startups
          </a>
        </footer>
      </div>
    </main>
  );
}
