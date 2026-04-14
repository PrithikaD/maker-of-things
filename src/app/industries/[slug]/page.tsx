import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import StartupCard from "../../../components/StartupCard";
import { getIndustryDirectoryBySlug } from "../../../lib/directory";
import { getIndustrySlugs } from "../../../lib/industries";

export async function generateStaticParams() {
  const slugs = await getIndustrySlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  "use cache";
  cacheLife("hours");

  const { slug } = await params;
  const industry = await getIndustryDirectoryBySlug(slug);

  if (!industry) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-cream">
      <section
        className="border-b border-rule"
        style={{
          background: `linear-gradient(180deg, ${industry.colorLight} 0%, #f9f6f0 100%)`,
        }}
      >
        <div className="mx-auto max-w-6xl px-6 py-16">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
          >
            ← Back to directory
          </Link>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-3xl">{industry.emoji}</p>
              <h1 className="mt-4 font-serif text-5xl leading-none text-ink sm:text-7xl">
                {industry.name}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted">
                {industry.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/10 bg-white/75 px-5 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Problems
                </p>
                <p className="mt-3 font-serif text-3xl text-ink">
                  {industry.problems.length}
                </p>
              </div>
              <div className="rounded-2xl border border-black/10 bg-white/75 px-5 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Startups
                </p>
                <p className="mt-3 font-serif text-3xl text-ink">
                  {industry.startups.length}
                </p>
              </div>
            </div>
          </div>

          {industry.problems.length > 0 && (
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {industry.problems.map((problem) => (
                <div
                  key={problem}
                  className="rounded-2xl border border-black/8 bg-white/75 px-5 py-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                    Problem
                  </p>
                  <p className="mt-3 text-sm leading-7 text-ink">{problem}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {industry.categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-10">
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
            How we categorize the space
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {industry.categories.map((category) => (
              <article
                key={category}
                className="rounded-[1.5rem] border border-rule bg-white px-5 py-5"
              >
                <div
                  className="h-1 w-12 rounded-full"
                  style={{ backgroundColor: industry.color }}
                />
                <h3 className="mt-4 font-serif text-2xl text-ink">{category}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {industry.categoryDescriptions[category] ||
                    "A recurring shape we use to organize this industry."}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="border-t border-rule py-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
            Startups
          </h2>
        </div>

        {industry.startups.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-rule px-8 py-16 text-center">
            <p className="font-serif text-3xl text-ink">
              No startups are published in this industry yet.
            </p>
          </div>
        ) : (
          <div>
            {industry.startups.map((startup, index) => (
              <StartupCard key={startup.id} startup={startup} index={index + 1} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
