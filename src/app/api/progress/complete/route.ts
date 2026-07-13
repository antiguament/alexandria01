import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const userId = session.user.id;
  const { videoId } = await request.json();
  if (!videoId) {
    return NextResponse.json({ error: "videoId requerido" }, { status: 400 });
  }

  const video = await db.videos.findById(videoId);
  if (!video) {
    return NextResponse.json({ error: "Video no encontrado" }, { status: 404 });
  }

  const existing = await db.userProgress.findFirst({ userId, videoId } as any);
  if (existing?.completado) {
    const stats = await db.userStats.findFirst({ userId } as any);
    return NextResponse.json({ alreadyCompleted: true, stats: stats ?? { totalPoints: 0, level: 1, videosCompleted: 0 } });
  }

  if (existing) {
    await db.userProgress.update(existing.id, { completado: true } as any);
  } else {
    await db.userProgress.create({ userId, videoId, completado: true } as any);
  }

  const concepts = await db.videoConcepts.findMany({ videoId } as any);
  const pointsEarned = concepts.reduce((sum, c) => sum + c.pointsValue, 0);

  let stats = await db.userStats.findFirst({ userId } as any);
  if (stats) {
    stats = await db.userStats.update(stats.id, {
      totalVistos: (stats.totalVistos ?? 0) + 1,
      totalScore: (stats.totalScore ?? 0) + pointsEarned,
      puntosTotales: (stats.puntosTotales ?? 0) + pointsEarned,
    } as any);
  } else {
    stats = await db.userStats.create({
      userId,
      totalVistos: 1,
      totalRatings: 0,
      totalScore: pointsEarned,
      puntosTotales: pointsEarned,
    } as any);
  }

  return NextResponse.json({
    completed: true,
    concepts: concepts.map((c) => ({ name: c.conceptName, points: c.pointsValue })),
    pointsEarned,
    stats,
  });
}
