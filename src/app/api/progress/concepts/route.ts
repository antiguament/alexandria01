import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const completed = await prisma.userProgress.findMany({
    where: { userId: session.user.id, status: "completado" },
    select: { videoId: true },
  });

  const videoIds = completed.map((p) => p.videoId);
  const concepts = await prisma.videoConcept.findMany({
    where: { videoId: { in: videoIds } },
    select: { conceptName: true, pointsValue: true },
  });

  const allConcepts = await prisma.videoConcept.findMany({
    select: { id: true, conceptName: true, pointsValue: true, videoId: true },
  });

  const unlockedSet = new Set(concepts.map((c) => c.conceptName));

  return NextResponse.json({
    unlocked: concepts,
    total: allConcepts.length,
    tree: allConcepts.map((c) => ({
      id: c.id,
      name: c.conceptName,
      points: c.pointsValue,
      unlocked: unlockedSet.has(c.conceptName),
    })),
  });
}
