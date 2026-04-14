import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getStartupBySlug,
  getStartupSlugs,
  spotifyEmbedUrl,
  youtubeEmbedUrl,
} from "../../../lib/startups";

export async function generateStaticParams() {
  const slugs = await getStartupSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function StartupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  "use cache";
  cacheLife("hours");

  const { slug } = await params;
  const startup = await getStartupBySlug(slug);

  if (!startup) {
    notFound();
  }

  const ytEmbed = youtubeEmbedUrl(startup.youtubeLink);
  const spEmbed = spotifyEmbedUrl(startup.spotifyLink);

  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link
          href="/"
          className="text-sm font-mono text-muted transition-colors hover:text-ink"
        >
          ← All startups
        </Link>

        <header className="mb-10 mt-8">
          <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight">
            {startup.name}
          </h1>

          {(startup.stage || startup.industry.length > 0) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {startup.stage && (
                <span className="rounded-full bg-rule px-3 py-0.5 font-mono text-xs text-ink">
                  {startup.stage}
                </span>
              )}
              {startup.industry.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-rule px-3 py-0.5 font-mono text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {(startup.founders.length > 0 || startup.amountRaised) && (
            <div className="mt-4 flex flex-wrap gap-6 text-sm text-muted">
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

          <div className="mt-8 border-t border-rule" />
        </header>

        {startup.whatTheyDo && (
          <section className="mb-8">
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">
              What they do
            </h2>
            <p className="text-lg leading-relaxed">{startup.whatTheyDo}</p>
          </section>
        )}

        {startup.howItWorks && (
          <section className="mb-8">
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">
              How it works
            </h2>
            <p className="text-base leading-relaxed text-muted">
              {startup.howItWorks}
            </p>
          </section>
        )}

        {startup.investors.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">
              Investors
            </h2>
            <p className="text-base text-muted">{startup.investors.join(", ")}</p>
          </section>
        )}

        {startup.competitors.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">
              In the same space
            </h2>
            <p className="text-base text-muted">
              {startup.competitors.join(" · ")}
            </p>
          </section>
        )}

        {(ytEmbed || spEmbed || startup.essayLink) && (
          <section className="mt-10 flex flex-col gap-6">
            <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
              Media
            </h2>

            {ytEmbed && (
              <div className="aspect-video w-full overflow-hidden rounded-lg">
                <iframe
                  src={ytEmbed}
                  title={`${startup.name} on YouTube`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            )}

            {spEmbed && (
              <div className="h-[152px] w-full overflow-hidden rounded-lg">
                <iframe
                  src={spEmbed}
                  title={`${startup.name} on Spotify`}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="h-full w-full"
                />
              </div>
            )}

            {startup.essayLink && (
              <a
                href={startup.essayLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted underline transition-colors hover:text-ink"
              >
                Read essay →
              </a>
            )}
          </section>
        )}

        <footer className="mt-16 border-t border-rule pt-8">
          <Link
            href="/"
            className="text-xs font-mono text-muted transition-colors hover:text-ink"
          >
            ← Back to all startups
          </Link>
        </footer>
      </div>
    </main>
  );
}
