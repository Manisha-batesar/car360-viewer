import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const dataPath = path.join(process.cwd(), "data", "car.json");

export async function GET() {
  try {
    // Serve the JSON so the UI mimics a backend call without standing up a DB.
    const fileBuffer = await fs.readFile(dataPath, "utf8");
    const data = JSON.parse(fileBuffer);

    // Return the data as-is since it already has the proper structure
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to read car data", error);
    return NextResponse.json(
      { error: "Unable to load car data at the moment." },
      { status: 500 }
    );
  }
}


