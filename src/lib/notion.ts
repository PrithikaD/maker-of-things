// notion connection setup 
// now other files can use the notion client too 
// imports notion SDK (software development kit) that make it easier to interact with database 

// notion's client allows you to send requests to notion's api and edit the pages 
import { Client } from "@notionhq/client";

export const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

export const NOTION_STARTUPS_DATABASE_ID = process.env.NOTION_STARTUPS_DATABASE_ID as string;
export const NOTION_INDUSTRIES_DATABASE_ID = process.env.NOTION_INDUSTRIES_DATABASE_ID as string;