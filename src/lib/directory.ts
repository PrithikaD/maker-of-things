import { getIndustries } from "./industries";
import { getStartups } from "./startups";
import type { IndustryWithStartups } from "../types/industry";

export async function getDirectory(): Promise<IndustryWithStartups[]> {
  const [industries, startups] = await Promise.all([getIndustries(), getStartups()]);

  return industries.map((industry) => ({
    ...industry,
    startups: startups.filter((s) => s.industry.includes(industry.id)),
  }));
}
