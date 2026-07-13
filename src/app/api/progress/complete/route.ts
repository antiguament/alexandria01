import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { videoId } = await request.json();
  if (!videoId) {
    return NextResponse.json({ error: "videoId requerido" }, { status: 400 });
  }

  const video = await prisma.video.findUnique({ where: { id: videoId } });
  if (!video) {
    return NextResponse.json({ error: "Video no encontrado" }, { status: 404 });
  }

  const existing = await prisma.userProgress.findUnique({
    where: { userId_videoId: { userId: session.user.id, videoId } },
  });

  if (existing?.status === "completado") {
    const stats = await prisma.userStats.findUnique({ where: { userId: session.user.id } });
    return NextResponse.json({ alreadyCompleted: true, stats });
  }

  const [progress] = await prisma.$transaction([
    prisma.userProgress.upsert({
      where: { userId_videoId: { userId: session.user.id, videoId } },
      create: {
        userId: session.user.id,
        videoId,
        status: "completado",
        completedAt: new Date(),
      },
      update: {
        status: "completado",
        completedAt: new Date(),
      },
    }),
  ]);

  const concepts = await prisma.videoConcept.findMany({ where: { videoId } });
  const pointsEarned = concepts.reduce((sum, c) => sum + c.pointsValue, 0);

  const stats = await prisma.userStats.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      totalPoints: pointsEarned,
      videosCompleted: 1,
      level: pointsEarned >= 1000 ? Math.floor(pointsEarned / 1000) + 1 : 1,
    },
    update: {
      totalPoints: { increment: pointsEarned },
      videosCompleted: { increment: 1 },
    },
  });

  const newLevel = Math.floor(stats.totalPoints / 1000) + 1;
  if (newLevel > stats.level) {
    await prisma.userStats.update({
      where: { userId: session.user.id },
      data: { level: newLevel },
    });
    stats.level = newLevel;
  }

  return NextResponse.json({
    completed: true,
    concepts: concepts.map((c) => ({ name: c.conceptName, points: c.pointsValue })),
    pointsEarned,
    stats,
  });
}
