import { cacheLife, cacheTag } from "next/cache";
import type { Industry } from "../types/industry";
import { getSupabase } from "./supabase";

const INDUSTRY_COLUMNS = [
  "id",
  "slug",
  "name",
  "emoji",
  "description",
  "problems",
  "color",
  "color_dark",
  "color_light",
].join(", ");

const CATEGORY_COLUMNS = [
  "id",
  "industry_id",
  "name",
  "description",
  "sort_order",
].join(", ");

type IndustryRow = {
  id: string;
  slug: string;
  name: string;
  emoji: string | null;
  description: string | null;
  problems: string[] | null;
  color: string | null;
  color_dark: string | null;
  color_light: string | null;
};

type CategoryRow = {
  id: string;
  industry_id: string;
  name: string;
  description: string | null;
  sort_order: number;
};

function mapRowToIndustry(row: IndustryRow, categories: CategoryRow[]): Industry {
  const categoryDescriptions: Record<string, string> = {};

  for (const category of categories) {
    if (category.description) {
      categoryDescriptions[category.name] = category.description;
    }
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    emoji: row.emoji ?? "",
    color: row.color ?? "#888888",
    colorDark: row.color_dark ?? "#555555",
    colorLight: row.color_light ?? "#f5f5f0",
    description: row.description ?? "",
    problems: row.problems ?? [],
    categories: categories.map((category) => category.name),
    categoryDescriptions,
  };
}

export async function getIndustries(): Promise<Industry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("industries");

  const supabase = getSupabase();
  if (!supabase) return [];

  const [industriesResult, categoriesResult] = await Promise.all([
    supabase.from("industries").select(INDUSTRY_COLUMNS).order("name"),
    supabase.from("categories").select(CATEGORY_COLUMNS).order("sort_order"),
  ]);

  if (industriesResult.error) throw industriesResult.error;
  if (categoriesResult.error) throw categoriesResult.error;

  const categoriesByIndustry = new Map<string, CategoryRow[]>();

  for (const category of categoriesResult.data as CategoryRow[]) {
    const existing = categoriesByIndustry.get(category.industry_id) ?? [];
    existing.push(category);
    categoriesByIndustry.set(category.industry_id, existing);
  }

  return (industriesResult.data as IndustryRow[]).map((industry) =>
    mapRowToIndustry(industry, categoriesByIndustry.get(industry.id) ?? [])
  );
}

export async function getIndustrySlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("industries");

  const industries = await getIndustries();
  return industries.map((industry) => industry.slug);
}
