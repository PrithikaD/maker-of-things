import type { Startup } from "./startup";

export type Industry = {
  id: string;
  slug: string;
  name: string;
  emoji: string;
  color: string;
  colorDark: string;
  colorLight: string;
  description: string;
  problems: string[];
  categories: string[];
  categoryDescriptions: Record<string, string>;
};

export type IndustryWithStartups = Industry & {
  startups: Startup[];
};
