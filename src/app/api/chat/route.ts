import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletion, type MistralMessage } from "@/lib/mistral";

export async function POST(request: NextRequest) {
  try {
    const { message, sessionId } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "Mensaje requerido" }, { status: 400 });
    }

    const videos = await prisma.video.findMany({
      where: { activo: true },
      include: {
        modulo: {
          include: { ruta: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const catalogoContext = videos
      .slice(0, 30)
      .map(
        (v) =>
          `- "${v.tituloPersonalizado}" [id:${v.id}] (${v.youtubeId}) — ${v.canalNombre} — ${v.resumen?.slice(0, 200) ?? ""} — Ruta: ${v.modulo.ruta.titulo} / Módulo: ${v.modulo.titulo} [${v.modulo.nivel}]`
      )
      .join("\n");

    const systemPrompt = `Eres un copiloto de YouTube experto llamado Alexandria. Responde en español, sé conciso. Recomienda videos usando [[VIDEO:id]]. Catálogo:\n${catalogoContext || "(sin contenido)"}`;

    const history = await prisma.chatHistory.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
      take: 10,
    });

    const mistralMessages: MistralMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.map((h) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    const catalogForMistral = videos.map((v) => ({
      id: v.id,
      titulo: v.tituloPersonalizado,
      ruta: v.modulo.ruta.titulo,
      modulo: v.modulo.titulo,
    }));

    const aiResponse = await chatCompletion(mistralMessages, "mistral-small-latest", 0.7, catalogForMistral);

    const videoMatch = aiResponse.content.match(/\[\[VIDEO:(\d+)\]\]/);
    let videoId: number | null = null;
    if (videoMatch) {
      videoId = parseInt(videoMatch[1], 10);
    }

    const cleanContent = aiResponse.content.replace(/\[\[VIDEO:\d+\]\]/g, "").trim();

    if (sessionId) {
      await prisma.chatHistory.createMany({
        data: [
          { sessionId, role: "user", content: message },
          {
            sessionId,
            role: "assistant",
            content: cleanContent || aiResponse.content,
            videoId,
          },
        ],
      });
    }

    let videoData = null;
    if (videoId) {
      videoData = await prisma.video.findUnique({
        where: { id: videoId },
        select: {
          id: true,
          youtubeId: true,
          tituloPersonalizado: true,
          thumbnailUrl: true,
          canalNombre: true,
          duracion: true,
        },
      });
    }

    return NextResponse.json({
      content: cleanContent || aiResponse.content,
      video: videoData,
      usage: aiResponse.usage,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Error al procesar el mensaje" },
      { status: 500 }
    );
  }
}
