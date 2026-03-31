// receives the request from /api/startups, calls notion, gets startup rows
// turns them into JSON, and send it back to localhost 

// allows conversion to JSON 
import { NextResponse } from "next/server";
// importing client for request, and databaseID 
// folder listed 
import { notion, NOTION_DATABASE_ID } from "../../../lib/notion";

// export means anyone can use the function
// when /api/startups gets hit with a GET request from browser, this function will run 
export async function GET() {
  try {
    // uses the client, who goes to api to query the data source
    // returns the rows/pages inside, database ID shows which page to look into
    const response = await notion.dataSources.query({
      data_source_id: NOTION_DATABASE_ID,
    });


    // return it in a JSON format 
    // data still hasn't been cleaned 
    return NextResponse.json({
      ok: true,
      results: response.results,
    });
  } catch (error) {
    // returns error in the console terminal 
    console.error("Error fetching Notion startups:", error);

    // returns error on the browser 
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to fetch startups from Notion",
      },
      { status: 500 }
    );
  }
}