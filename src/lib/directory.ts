import { cacheLife, cacheTag } from "next/cache";
import type { IndustryWithStartups } from "../types/industry";
import { getIndustries } from "./industries";
import { getStartups } from "./startups";

export async function getDirectory(): Promise<IndustryWithStartups[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("directory");

  const [industries, startups] = await Promise.all([getIndustries(), getStartups()]);

  return industries.map((industry) => ({
    ...industry,
    startups: startups.filter((startup) => startup.industry.includes(industry.name)),
  }));
}

export async function getIndustryDirectoryBySlug(
  slug: string
): Promise<IndustryWithStartups | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("directory");
  cacheTag(`industry:${slug}`);

  const directory = await getDirectory();
  return directory.find((industry) => industry.slug === slug) ?? null;
}
