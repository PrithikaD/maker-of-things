import { supabase } from "./supabase";
import type { Startup } from "../types/startup";

export function youtubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:[?&]v=|youtu\.be\/)([^&\s]+)/);
  if (!match) return null;
  return `https://www.youtube.com/embed/${match[1]}`;
}

export function spotifyEmbedUrl(url: string): string | null {
  if (!url) return null;
  const match = url.match(/open\.spotify\.com\/(episode|show|track|album|playlist)\/([^?]+)/);
  if (!match) return null;
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}`;
}

type StartupRow = {
  id: string;
  industry_id: string;
  name: string;
  slug: string;
  what: string | null;
  how: string | null;
  stage: string | null;
  raised: number | null;
  founders: string | null;
  investors: string | null;
  competitors: string | null;
  link: string | null;
  youtube: string | null;
  essay: string | null;
  podcast: string | null;
  logo_url: string | null;
  image_url: string | null;
  brand_color: string | null;
  brand_accent: string | null;
};

function splitCsv(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").map((s) => s.trim()).filter(Boolean);
}

function mapRowToStartup(row: StartupRow): Startup {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    segment: "",
    founders: splitCsv(row.founders),
    amountRaised: row.raised != null ? String(row.raised) : "",
    stage: row.stage ?? "",
    investors: splitCsv(row.investors),
    whatTheyDo: row.what ?? "",
    industry: [row.industry_id],
    howItWorks: row.how ?? "",
    competitors: splitCsv(row.competitors),
    youtubeLink: row.youtube ?? "",
    spotifyLink: row.podcast ?? "",
    essayLink: row.essay ?? "",
    image: row.image_url ?? "",
    brandColor: row.brand_color ?? "",
    brandAccent: row.brand_accent ?? "",
    logoUrl: row.logo_url ?? "",
  };
}

export async function getStartups(): Promise<Startup[]> {
  const { data, error } = await supabase.from("startups").select("*");
  if (error) throw error;
  return (data as StartupRow[]).map(mapRowToStartup);
}

export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  const { data, error } = await supabase
    .from("startups")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return mapRowToStartup(data as StartupRow);
}
