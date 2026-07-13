import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const completed = await db.userProgress.findMany({ userId: session.user.id, completado: true } as any);
  const videoIds = completed.map((p) => p.videoId);
  const allConcepts = await db.videoConcepts.findAll();
  const concepts = allConcepts.filter((c) => videoIds.includes(c.videoId));
  const unlockedSet = new Set(concepts.map((c) => c.conceptName));

  return NextResponse.json({
    unlocked: concepts.map((c) => ({ conceptName: c.conceptName, pointsValue: c.pointsValue })),
    total: allConcepts.length,
    tree: allConcepts.map((c) => ({
      id: c.id,
      name: c.conceptName,
      points: c.pointsValue,
      unlocked: unlockedSet.has(c.conceptName),
    })),
  });
}
