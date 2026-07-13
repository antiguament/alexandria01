import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getTranscript } from "@/lib/youtube-transcript";
import { chatCompletion } from "@/lib/mistral";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const video = await db.videos.findById(parseInt(id, 10));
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
      await db.videos.update(video.id, { notasTecnicas: translatedText } as any);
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
