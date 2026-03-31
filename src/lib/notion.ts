// notion connection setup 
// now other files can use the notion client too 
// imports notion SDK (software development kit) that make it easier to interact with database 

// notion's client allows you to send requests to notion's api and edit the pages 
import { Client } from "@notionhq/client";

// creates a new reusable object called "notion"
// export means that client can be used anywhere else 
export const notion = new Client({
    // when calling notion, look inside env.local for notion token for API auth request 
  auth: process.env.NOTION_TOKEN,
});

// creates a resuable string that pulls database ID from env.local 
export const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID as string;