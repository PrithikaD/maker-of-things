// ─── Notion data fetching + Startup mapping ───────────────────────────────
// This file is the single place that talks to Notion.
// Everything else in the app imports from here — nothing else calls Notion directly.

// Import the shared Notion client and database ID from our setup file
import { notion, NOTION_DATABASE_ID } from "./notion";

// Import the Startup shape we defined in types/startup.ts
// This is a TypeScript "type" — it describes the shape of data, not actual code
import type { Startup } from "../types/startup";

// Import the PageObjectResponse type from the Notion SDK.
// A "PageObjectResponse" is a fully-populated Notion page row — it has all properties.
// (There's also a "PartialPageObjectResponse" which only has the id — we skip those.)
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";

// ─── Helper: extract plain text from a Notion rich text array ─────────────
// Notion stores text in "rich text" format — it's an array of chunks,
// each with formatting (bold, italic, color...) and a plain_text value.
// This helper collapses all chunks into one plain string.
function richText(chunks: { plain_text: string }[]): string {
  // .map() turns each chunk into just its plain_text string
  // .join("") glues them together with no separator
  return chunks.map((c) => c.plain_text).join("");
}

// ─── Helper: extract a YouTube embed URL from any YouTube link ────────────
// YouTube watch URLs look like: https://www.youtube.com/watch?v=dQw4w9WgXcQ
// YouTube short URLs look like: https://youtu.be/dQw4w9WgXcQ
// Embed URLs look like:         https://www.youtube.com/embed/dQw4w9WgXcQ
// Browsers can only embed the /embed/ form inside an <iframe>.
export function youtubeEmbedUrl(url: string): string | null {
  // If the string is empty, return null immediately
  if (!url) return null;

  // This regex matches either:
  //   - ?v=VIDEO_ID (from watch URLs)
  //   - youtu.be/VIDEO_ID (from short URLs)
  // The captured group ([^&\s]+) grabs everything until an & or whitespace
  const match = url.match(/(?:[?&]v=|youtu\.be\/)([^&\s]+)/);

  // If no match, the URL isn't a recognizable YouTube link
  if (!match) return null;

  // match[1] is the captured VIDEO_ID
  return `https://www.youtube.com/embed/${match[1]}`;
}

// ─── Helper: extract a Spotify embed URL from any Spotify link ────────────
// Spotify share URLs look like: https://open.spotify.com/episode/ID or /show/ID
// Embed URLs look like:         https://open.spotify.com/embed/episode/ID
export function spotifyEmbedUrl(url: string): string | null {
  if (!url) return null;

  // This regex matches the path segment after open.spotify.com/
  // e.g. "episode/4AB3f..." or "show/4AB3f..."
  const match = url.match(/open\.spotify\.com\/(episode|show|track|album|playlist)\/([^?]+)/);

  if (!match) return null;

  // match[1] = type (episode, show, track, etc.)
  // match[2] = the Spotify ID
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}`;
}

// ─── Helper: safely read a property value from a Notion page ──────────────
// Notion properties are a big discriminated union type — each property has
// a "type" field that tells you what shape the value is in.
// This helper takes the raw property record and a key name, and extracts
// the value based on what type it is.
//
// NOTE: The keys here must match the property names in YOUR Notion database.
//       If your column is called "YouTube Link" in Notion, pass "YouTube Link".
//       They are case-sensitive. Update these in mapPageToStartup() below.
function getProp(
  properties: PageObjectResponse["properties"],
  key: string
): PageObjectResponse["properties"][string] | undefined {
  // Just look up the key in the properties record — may be undefined
  return properties[key];
}

// ─── Core mapping: Notion page row → Startup object ──────────────────────
// This is where we translate the raw Notion API response into the clean
// Startup shape our UI components expect.
//
// ⚠️  IMPORTANT: The strings in quotes below (e.g. "Name", "YouTube Link")
//     must exactly match the column names in your Notion database.
//     If Notion says "Startup Name" but you write "Name" here, it returns undefined.
function mapPageToStartup(page: PageObjectResponse): Startup {
  const p = page.properties; // shorthand — just to keep lines short

  // ── Name ────────────────────────────────────────────────────────────────
  // The Notion "title" property is the main name field of each row.
  // It's stored as an array of rich text chunks (even if there's only one).
  const nameProp = getProp(p, "Name"); // ← change "Name" if your column is named differently
  const name =
    nameProp?.type === "title" ? richText(nameProp.title) : "Untitled";

  // ── Slug ────────────────────────────────────────────────────────────────
  // A slug is a URL-safe version of the name, used in the /startups/[slug] route.
  // If you have a dedicated "Slug" column in Notion, use that.
  // Otherwise we generate it from the name: "Acme Corp" → "acme-corp"
  const slugProp = getProp(p, "Slug"); // ← change "Slug" or remove if not in Notion
  const slug =
    slugProp?.type === "rich_text" && slugProp.rich_text.length > 0
      ? richText(slugProp.rich_text)
      : // Fallback: lowercase + replace spaces and special chars with hyphens
        name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ── Founders ────────────────────────────────────────────────────────────
  // Stored as a rich_text field (comma-separated names), e.g. "Alice, Bob"
  // We split on commas and trim whitespace to get an array of strings.
  const foundersProp = getProp(p, "Founders"); // ← change "Founders" if needed
  const founders =
    foundersProp?.type === "rich_text"
      ? richText(foundersProp.rich_text)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  // ── Amount Raised ────────────────────────────────────────────────────────
  // A plain text field like "$2M" or "Bootstrapped"
  const amountProp = getProp(p, "Amount Raised"); // ← change "Amount Raised" if needed
  const amountRaised =
    amountProp?.type === "rich_text" ? richText(amountProp.rich_text) : "";

  // ── Stage ────────────────────────────────────────────────────────────────
  // A select (single-choice) property — e.g. "Seed", "Series A", "Pre-Seed"
  const stageProp = getProp(p, "Stage"); // ← change "Stage" if needed
  const stage =
    stageProp?.type === "select" ? (stageProp.select?.name ?? "") : "";

  // ── Investors ────────────────────────────────────────────────────────────
  // Either a rich_text (comma-separated) or multi_select — adjust accordingly
  const investorsProp = getProp(p, "Investors"); // ← change "Investors" if needed
  const investors =
    investorsProp?.type === "rich_text"
      ? richText(investorsProp.rich_text)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : investorsProp?.type === "multi_select"
        ? investorsProp.multi_select.map((s) => s.name)
        : [];

  // ── What They Do ─────────────────────────────────────────────────────────
  // A rich_text paragraph — the one-liner pitch for the startup
  const wtdProp = getProp(p, "What They Do"); // ← change "What They Do" if needed
  const whatTheyDo =
    wtdProp?.type === "rich_text" ? richText(wtdProp.rich_text) : "";

  // ── Industry ─────────────────────────────────────────────────────────────
  // A multi_select property — e.g. ["Fintech", "B2B"]
  const industryProp = getProp(p, "Industry"); // ← change "Industry" if needed
  const industry =
    industryProp?.type === "multi_select"
      ? industryProp.multi_select.map((s) => s.name)
      : [];

  // ── How It Works ─────────────────────────────────────────────────────────
  // A longer rich_text field explaining the business model
  const hiwProp = getProp(p, "How It Works"); // ← change "How It Works" if needed
  const howItWorks =
    hiwProp?.type === "rich_text" ? richText(hiwProp.rich_text) : "";

  // ── Competitors ───────────────────────────────────────────────────────────
  // Rich_text or multi_select — comma-separated competitor names
  const compProp = getProp(p, "Competitors"); // ← change "Competitors" if needed
  const competitors =
    compProp?.type === "rich_text"
      ? richText(compProp.rich_text)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : compProp?.type === "multi_select"
        ? compProp.multi_select.map((s) => s.name)
        : [];

  // ── YouTube Link ──────────────────────────────────────────────────────────
  // A url property — the raw YouTube watch URL
  const ytProp = getProp(p, "YouTube Link"); // ← change "YouTube Link" if needed
  const youtubeLink = ytProp?.type === "url" ? (ytProp.url ?? "") : "";

  // ── Spotify Link ──────────────────────────────────────────────────────────
  const spProp = getProp(p, "Spotify Link"); // ← change "Spotify Link" if needed
  const spotifyLink = spProp?.type === "url" ? (spProp.url ?? "") : "";

  // ── Essay Link ────────────────────────────────────────────────────────────
  const essayProp = getProp(p, "Essay Link"); // ← change "Essay Link" if needed
  const essayLink = essayProp?.type === "url" ? (essayProp.url ?? "") : "";

  // ── Image ─────────────────────────────────────────────────────────────────
  // Notion "files" properties return URLs that expire after ~1 hour.
  // For a production app you'd want to proxy these. For now, grab the first one.
  const imgProp = getProp(p, "Image"); // ← change "Image" if needed
  let image = "";
  if (imgProp?.type === "files" && imgProp.files.length > 0) {
    const first = imgProp.files[0];
    // Notion files can be "file" (Notion-hosted, with expiry URL) or "external" (a plain URL)
    if (first.type === "file") image = first.file.url;
    else if (first.type === "external") image = first.external.url;
  }

  // ── Return the clean Startup object ───────────────────────────────────────
  return {
    id: page.id,
    name,
    slug,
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
  };
}

// ─── Main exported function: fetch all startups from Notion ──────────────
// This is what the homepage and other pages call.
// It's async because the Notion API request takes time.
export async function getStartups(): Promise<Startup[]> {
  // Call Notion's dataSources.query — this returns all rows in the database.
  // In @notionhq/client v5 the API changed from databases.query → dataSources.query.
  // The parameter changed from database_id → data_source_id.
  const response = await notion.dataSources.query({
    data_source_id: NOTION_DATABASE_ID,
    // You can add sorts or filters here if you want:
    // sorts: [{ property: "Name", direction: "ascending" }],
  });

  // response.results is an array that can contain:
  //   - PageObjectResponse       (full page — has all properties) ← we want these
  //   - PartialPageObjectResponse (only has id — no properties)
  //   - DataSourceObjectResponse  (the database itself — not a row)
  //
  // We filter to only keep full PageObjectResponse items by checking for "properties"
  const pages = response.results.filter(
    (r): r is PageObjectResponse =>
      r.object === "page" && "properties" in r
  );

  // Map each full page row to a clean Startup object using our helper above
  return pages.map(mapPageToStartup);
}

// ─── Fetch a single startup by its slug ───────────────────────────────────
// Used by the /startups/[slug] detail page.
// We fetch all startups and find the matching one.
// (For a large database you'd want to query with a filter instead.)
export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  const all = await getStartups();
  // Array.find() returns the first match, or undefined if none
  return all.find((s) => s.slug === slug) ?? null;
}
