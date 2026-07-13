import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { videoId, rating } = await request.json();
  if (!videoId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "videoId y rating (1-5) requeridos" }, { status: 400 });
  }

  await prisma.userProgress.upsert({
    where: { userId_videoId: { userId: session.user.id, videoId } },
    create: {
      userId: session.user.id,
      videoId,
      ratingGiven: rating,
    },
    update: {
      ratingGiven: rating,
    },
  });

  return NextResponse.json({ success: true });
}
