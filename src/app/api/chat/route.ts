import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { chatCompletion, type MistralMessage } from "@/lib/mistral";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const { message } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "Mensaje requerido" }, { status: 400 });
    }

    const videos = (await db.videos.findMany({ activo: true } as any)).slice(0, 50);
    const modulos = await db.modulos.findAll();
    const rutas = await db.rutas.findAll();

    const catalogoContext = videos
      .slice(0, 30)
      .map((v) => {
        const m = modulos.find((mod) => mod.id === v.moduloId);
        const r = m ? rutas.find((ru) => ru.id === m.rutaId) : null;
        return `- "${v.tituloPersonalizado}" [id:${v.id}] (${v.youtubeId}) — ${v.canalNombre} — ${v.resumen?.slice(0, 200) ?? ""} — Ruta: ${r?.titulo ?? ""} / Módulo: ${m?.titulo ?? ""} [${m?.nivel ?? ""}]`;
      })
      .join("\n");

    const systemPrompt = `Eres un copiloto de YouTube experto llamado Alexandria. Responde en español, sé conciso. Recomienda videos usando [[VIDEO:id]]. Catálogo:\n${catalogoContext || "(sin contenido)"}`;

    const history = userId
      ? (await db.chatHistory.findMany({ userId } as any)).slice(-10)
      : [];

    const mistralMessages: MistralMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.map((h) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    const catalogForMistral = videos.map((v) => {
      const m = modulos.find((mod) => mod.id === v.moduloId);
      const r = m ? rutas.find((ru) => ru.id === m.rutaId) : null;
      return { id: v.id, titulo: v.tituloPersonalizado ?? "", ruta: r?.titulo ?? "", modulo: m?.titulo ?? "" };
    });

    const aiResponse = await chatCompletion(mistralMessages, "mistral-small-latest", 0.7, catalogForMistral);

    const videoMatch = aiResponse.content.match(/\[\[VIDEO:(\d+)\]\]/);
    let videoId: number | null = null;
    if (videoMatch) {
      videoId = parseInt(videoMatch[1], 10);
    }

    const cleanContent = aiResponse.content.replace(/\[\[VIDEO:\d+\]\]/g, "").trim();

    if (userId) {
      await db.chatHistory.create({ userId, role: "user", content: message } as any);
      await db.chatHistory.create({
        userId,
        role: "assistant",
        content: cleanContent || aiResponse.content,
        videoId,
      } as any);
    }

    let videoData = null;
    if (videoId) {
      const v = await db.videos.findById(videoId);
      if (v) {
        videoData = {
          id: v.id,
          youtubeId: v.youtubeId,
          tituloPersonalizado: v.tituloPersonalizado,
          thumbnailUrl: v.thumbnailUrl,
          canalNombre: v.canalNombre,
          duracion: v.duracion,
        };
      }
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
