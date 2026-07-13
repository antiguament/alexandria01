import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTranscript } from "@/lib/youtube-transcript";
import { chatCompletion } from "@/lib/mistral";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const video = await prisma.video.findUnique({
    where: { id: parseInt(id, 10) },
    select: { id: true, youtubeId: true, notasTecnicas: true },
  });

  if (!video) {
    return NextResponse.json({ error: "Video no encontrado" }, { status: 404 });
  }

  try {
    const transcript = await getTranscript(video.youtubeId);

    const systemPrompt = `Traduce al español, tono inspirador, párrafos cortos para móvil.`;

    const result = await chatCompletion(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Transcripción:\n\n${transcript.slice(0, 15000)}` },
      ],
      "mistral-small-latest",
      0.7
    );

    const translatedText = result.content;

    if (translatedText && video.notasTecnicas !== translatedText) {
      await prisma.video.update({
        where: { id: video.id },
        data: { notasTecnicas: translatedText },
      });
    }

    return NextResponse.json({
      transcript,
      translatedText,
      fromCache: false,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error al obtener traducción";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
