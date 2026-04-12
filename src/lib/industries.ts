import { supabase } from "./supabase";
import type { Industry } from "../types/industry";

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

function mapRowToIndustry(row: IndustryRow, cats: CategoryRow[]): Industry {
  const categories = cats.map((c) => c.name);
  const categoryDescriptions: Record<string, string> = {};
  for (const cat of cats) {
    if (cat.description) categoryDescriptions[cat.name] = cat.description;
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
    categories,
    categoryDescriptions,
  };
}

export async function getIndustries(): Promise<Industry[]> {
  const [industriesResult, categoriesResult] = await Promise.all([
    supabase.from("industries").select("*"),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  if (industriesResult.error) throw industriesResult.error;
  if (categoriesResult.error) throw categoriesResult.error;

  const catsByIndustry = new Map<string, CategoryRow[]>();
  for (const cat of categoriesResult.data as CategoryRow[]) {
    const list = catsByIndustry.get(cat.industry_id) ?? [];
    list.push(cat);
    catsByIndustry.set(cat.industry_id, list);
  }

  return (industriesResult.data as IndustryRow[]).map((row) =>
    mapRowToIndustry(row, catsByIndustry.get(row.id) ?? [])
  );
}
