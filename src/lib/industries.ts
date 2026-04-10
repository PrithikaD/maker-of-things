import { notion, NOTION_INDUSTRIES_DATABASE_ID } from "./notion";
import type { Industry } from "../types/industry";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";

function richText(chunks: { plain_text: string }[]): string {
  return chunks.map((c) => c.plain_text).join("");
}

function getProp(
  properties: PageObjectResponse["properties"],
  key: string
): PageObjectResponse["properties"][string] | undefined {
  return properties[key];
}

function mapPageToIndustry(page: PageObjectResponse): Industry {
  const p = page.properties;

  const nameProp = getProp(p, "name");
  const name =
    nameProp?.type === "title"
      ? richText(nameProp.title)
      : nameProp?.type === "rich_text"
        ? richText(nameProp.rich_text)
        : "Untitled";

  const slugProp = getProp(p, "slug");
  const slug =
    slugProp?.type === "rich_text" && slugProp.rich_text.length > 0
      ? richText(slugProp.rich_text)
      : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const emojiProp = getProp(p, "emoji");
  const emoji =
    emojiProp?.type === "rich_text" ? richText(emojiProp.rich_text) : "";

  const colorProp = getProp(p, "color");
  const color =
    colorProp?.type === "rich_text" ? richText(colorProp.rich_text) : "#888888";

  const colorDarkProp = getProp(p, "colorDark");
  const colorDark =
    colorDarkProp?.type === "rich_text" ? richText(colorDarkProp.rich_text) : "#555555";

  const colorLightProp = getProp(p, "colorLight");
  const colorLight =
    colorLightProp?.type === "rich_text" ? richText(colorLightProp.rich_text) : "#f5f5f0";

  const descProp = getProp(p, "description");
  const description =
    descProp?.type === "rich_text" ? richText(descProp.rich_text) : "";

  const problemsProp = getProp(p, "problems");
  const problems =
    problemsProp?.type === "multi_select"
      ? problemsProp.multi_select.map((s) => s.name)
      : [];

  const categoriesProp = getProp(p, "categories");
  const categories =
    categoriesProp?.type === "multi_select"
      ? categoriesProp.multi_select.map((s) => s.name)
      : [];

  const cat1Prop = getProp(p, "category #1 desc");
  const cat1Desc =
    cat1Prop?.type === "rich_text" ? richText(cat1Prop.rich_text) : "";

  const cat2Prop = getProp(p, "category #2 desc");
  const cat2Desc =
    cat2Prop?.type === "rich_text" ? richText(cat2Prop.rich_text) : "";

  const cat3Prop = getProp(p, "category #3 desc");
  const cat3Desc =
    cat3Prop?.type === "rich_text" ? richText(cat3Prop.rich_text) : "";

  const categoryDescriptions: Record<string, string> = {};
  if (categories[0] && cat1Desc) categoryDescriptions[categories[0]] = cat1Desc;
  if (categories[1] && cat2Desc) categoryDescriptions[categories[1]] = cat2Desc;
  if (categories[2] && cat3Desc) categoryDescriptions[categories[2]] = cat3Desc;

  return {
    id: page.id,
    slug,
    name,
    emoji,
    color,
    colorDark,
    colorLight,
    description,
    problems,
    categories,
    categoryDescriptions,
  };
}

export async function getIndustries(): Promise<Industry[]> {
  const response = await notion.dataSources.query({
    data_source_id: NOTION_INDUSTRIES_DATABASE_ID,
  });

  const pages = response.results.filter(
    (r): r is PageObjectResponse =>
      r.object === "page" && "properties" in r
  );

  return pages.map(mapPageToIndustry);
}
