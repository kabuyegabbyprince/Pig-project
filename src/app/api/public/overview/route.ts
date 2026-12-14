import { NextResponse } from "next/server";
import { getPublicPortalData } from "@/lib/public-portal-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicPortalData();
    return NextResponse.json(
      { success: true, data },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public overview GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load public project data." },
      { status: 500 }
    );
  }
}
