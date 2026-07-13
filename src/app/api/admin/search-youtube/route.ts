import { NextRequest, NextResponse } from "next/server";
import { searchCuratedVideos } from "@/lib/search-algorithm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const order = searchParams.get("order") as "viewCount" | "rating" | "relevance" | "date" | null;

  if (!q) {
    return NextResponse.json({ error: "Parámetro 'q' requerido" }, { status: 400 });
  }

  try {
    const results = await searchCuratedVideos(q, order ?? "viewCount");
    return NextResponse.json(results);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error al buscar";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
