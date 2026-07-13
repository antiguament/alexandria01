import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const userId = session.user.id;
  const { videoId, rating } = await request.json();
  if (!videoId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "videoId y rating (1-5) requeridos" }, { status: 400 });
  }

  const existing = await db.userProgress.findFirst({ userId, videoId } as any);
  if (existing) {
    await db.userProgress.update(existing.id, { rating } as any);
  } else {
    await db.userProgress.create({ userId, videoId, completado: false, rating } as any);
  }

  return NextResponse.json({ success: true });
}
