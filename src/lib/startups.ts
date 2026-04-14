import { cacheLife, cacheTag } from "next/cache";
import type { Startup } from "../types/startup";
import { getIndustries } from "./industries";
import { getSupabase } from "./supabase";

const STARTUP_COLUMNS = [
  "id",
  "industry_id",
  "name",
  "slug",
  "what",
  "how",
  "stage",
  "raised",
  "founders",
  "investors",
  "competitors",
  "essay",
  "youtube",
  "podcast",
  "logo_url",
  "image_url",
  "brand_color",
  "brand_accent",
].join(", ");

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);
const SPOTIFY_HOSTS = new Set(["open.spotify.com"]);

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
  essay: string | null;
  youtube: string | null;
  podcast: string | null;
  logo_url: string | null;
  image_url: string | null;
  brand_color: string | null;
  brand_accent: string | null;
};

type StartupSlugRow = {
  slug: string | null;
};

function normalizeHttpsUrl(
  value: string | null,
  allowedHosts?: ReadonlySet<string>
): string | null {
  if (!value) return null;

  try {
    const parsed = new URL(value);

    if (parsed.protocol !== "https:") {
      return null;
    }

    if (allowedHosts && !allowedHosts.has(parsed.hostname.toLowerCase())) {
      return null;
    }

    parsed.username = "";
    parsed.password = "";
    return parsed.toString();
  } catch {
    return null;
  }
}

export function youtubeEmbedUrl(url: string): string | null {
  const normalized = normalizeHttpsUrl(url, YOUTUBE_HOSTS);
  if (!normalized) return null;

  const parsed = new URL(normalized);
  let videoId = "";

  if (parsed.hostname === "youtu.be") {
    videoId = parsed.pathname.slice(1);
  } else if (parsed.pathname === "/watch") {
    videoId = parsed.searchParams.get("v") ?? "";
  } else if (parsed.pathname.startsWith("/embed/")) {
    videoId = parsed.pathname.split("/")[2] ?? "";
  } else if (parsed.pathname.startsWith("/shorts/")) {
    videoId = parsed.pathname.split("/")[2] ?? "";
  }

  const safeVideoId = videoId.match(/^[\w-]{6,}$/)?.[0];
  return safeVideoId ? `https://www.youtube.com/embed/${safeVideoId}` : null;
}

export function spotifyEmbedUrl(url: string): string | null {
  const normalized = normalizeHttpsUrl(url, SPOTIFY_HOSTS);
  if (!normalized) return null;

  const parsed = new URL(normalized);
  const [, mediaType = "", mediaId = ""] = parsed.pathname.split("/");

  if (
    !["episode", "show", "track", "album", "playlist"].includes(mediaType) ||
    !mediaId.match(/^[A-Za-z0-9]+$/)
  ) {
    return null;
  }

  return `https://open.spotify.com/embed/${mediaType}/${mediaId}`;
}

function splitCsv(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function mapRowToStartup(
  row: StartupRow,
  industryNameById: ReadonlyMap<string, string>
): Startup {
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
    industry: [industryNameById.get(row.industry_id) ?? row.industry_id],
    howItWorks: row.how ?? "",
    competitors: splitCsv(row.competitors),
    youtubeLink: normalizeHttpsUrl(row.youtube, YOUTUBE_HOSTS) ?? "",
    spotifyLink: normalizeHttpsUrl(row.podcast, SPOTIFY_HOSTS) ?? "",
    essayLink: normalizeHttpsUrl(row.essay) ?? "",
    image: row.image_url ?? "",
    brandColor: row.brand_color ?? "",
    brandAccent: row.brand_accent ?? "",
    logoUrl: row.logo_url ?? "",
  };
}

async function getIndustryNameById(): Promise<Map<string, string>> {
  const industries = await getIndustries();
  return new Map(industries.map((industry) => [industry.id, industry.name]));
}

export async function getStartups(): Promise<Startup[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("startups");

  const supabase = getSupabase();
  if (!supabase) return [];

  const [{ data, error }, industryNameById] = await Promise.all([
    supabase.from("startups").select(STARTUP_COLUMNS),
    getIndustryNameById(),
  ]);

  if (error) throw error;
  return (data as StartupRow[]).map((row) => mapRowToStartup(row, industryNameById));
}

export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("startups");
  cacheTag(`startup:${slug}`);

  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("startups")
    .select(STARTUP_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapRowToStartup(data as StartupRow, await getIndustryNameById());
}

export async function getStartupSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("startups");

  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase.from("startups").select("slug").order("slug");

  if (error) throw error;
  return ((data ?? []) as StartupSlugRow[]).flatMap((row) =>
    typeof row.slug === "string" && row.slug ? [row.slug] : []
  );
}
