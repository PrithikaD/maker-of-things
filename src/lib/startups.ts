import { notion, NOTION_STARTUPS_DATABASE_ID } from "./notion";
import type { Startup } from "../types/startup";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";

function richText(chunks: { plain_text: string }[]): string {
  return chunks.map((c) => c.plain_text).join("");
}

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

function getProp(
  properties: PageObjectResponse["properties"],
  key: string
): PageObjectResponse["properties"][string] | undefined {
  return properties[key];
}

function mapPageToStartup(page: PageObjectResponse): Startup {
  const p = page.properties;

  const nameProp = getProp(p, "name");
  const name =
    nameProp?.type === "title" ? richText(nameProp.title) : "Untitled";

  const slugProp = getProp(p, "slug");
  const slug =
    slugProp?.type === "rich_text" && slugProp.rich_text.length > 0
      ? richText(slugProp.rich_text)
      : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const foundersProp = getProp(p, "founders");
  const founders =
    foundersProp?.type === "rich_text"
      ? richText(foundersProp.rich_text).split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  // "raised" is a number in Notion, convert to string for display
  const raisedProp = getProp(p, "raised");
  const amountRaised =
    raisedProp?.type === "number" && raisedProp.number !== null
      ? String(raisedProp.number)
      : "";

  const stageProp = getProp(p, "stage");
  const stage =
    stageProp?.type === "select" ? (stageProp.select?.name ?? "") : "";

  const segmentProp = getProp(p, "segment");
  const segment =
    segmentProp?.type === "select" ? (segmentProp.select?.name ?? "") : "";

  const investorsProp = getProp(p, "investors");
  const investors =
    investorsProp?.type === "rich_text"
      ? richText(investorsProp.rich_text).split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  const whatProp = getProp(p, "what");
  const whatTheyDo =
    whatProp?.type === "rich_text" ? richText(whatProp.rich_text) : "";

  // "industry" is a relation — stores page IDs of related industry rows
  const industryProp = getProp(p, "industry");
  const industry =
    industryProp?.type === "relation"
      ? industryProp.relation.map((r) => r.id)
      : [];

  const howProp = getProp(p, "how");
  const howItWorks =
    howProp?.type === "rich_text" ? richText(howProp.rich_text) : "";

  const compProp = getProp(p, "competitors");
  const competitors =
    compProp?.type === "rich_text"
      ? richText(compProp.rich_text).split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  const ytProp = getProp(p, "youtube");
  const youtubeLink = ytProp?.type === "url" ? (ytProp.url ?? "") : "";

  const podcastProp = getProp(p, "podcast");
  const spotifyLink = podcastProp?.type === "url" ? (podcastProp.url ?? "") : "";

  const essayProp = getProp(p, "essay");
  const essayLink = essayProp?.type === "url" ? (essayProp.url ?? "") : "";

  const imgProp = getProp(p, "image");
  let image = "";
  if (imgProp?.type === "files" && imgProp.files.length > 0) {
    const first = imgProp.files[0];
    if (first.type === "file") image = first.file.url;
    else if (first.type === "external") image = first.external.url;
  }

  const brandColorProp = getProp(p, "brandColor");
  const brandColor =
    brandColorProp?.type === "rich_text" ? richText(brandColorProp.rich_text) : "";

  const brandAccentProp = getProp(p, "brandAccent");
  const brandAccent =
    brandAccentProp?.type === "rich_text" ? richText(brandAccentProp.rich_text) : "";

  const logoProp = getProp(p, "logo url");
  const logoUrl = logoProp?.type === "url" ? (logoProp.url ?? "") : "";

  return {
    id: page.id,
    name,
    slug,
    segment,
    founders,
    amountRaised,
    stage,
    investors,
    whatTheyDo,
    industry,
    howItWorks,
    competitors,
    youtubeLink,
    spotifyLink,
    essayLink,
    image,
    brandColor,
    brandAccent,
    logoUrl,
  };
}

export async function getStartups(): Promise<Startup[]> {
  const response = await notion.dataSources.query({
    data_source_id: NOTION_STARTUPS_DATABASE_ID,
  });

  const pages = response.results.filter(
    (r): r is PageObjectResponse =>
      r.object === "page" && "properties" in r
  );

  return pages.map(mapPageToStartup);
}

export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  const all = await getStartups();
  return all.find((s) => s.slug === slug) ?? null;
}
