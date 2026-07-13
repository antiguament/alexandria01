import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const userId = session.user.id;
  const allProgress = await db.userProgress.findAll();
  const userProgress = allProgress.filter((p) => p.userId === userId);
  const modulos = await db.modulos.findAll();
  const rutas = await db.rutas.findAll();
  const allVideos = (await db.videos.findMany({ activo: true } as any));

  function buildResponse(v: any, type: string) {
    const m = modulos.find((mod) => mod.id === v.moduloId);
    const r = m ? rutas.find((ru) => ru.id === m.rutaId) : null;
    return {
      type,
      videoId: v.id,
      youtubeId: v.youtubeId,
      titulo: v.tituloPersonalizado,
      thumbnailUrl: v.thumbnailUrl,
      duracion: v.duracion,
      moduloTitulo: m?.titulo ?? "",
      rutaTitulo: r?.titulo ?? "",
      rutaSlug: r?.slug ?? "",
    };
  }

  const completedIds = new Set(userProgress.filter((p) => p.completado).map((p) => p.videoId));
  const completedVideos = allVideos.filter((v) => completedIds.has(v.id));
  const lastCompleted = completedVideos.sort((a, b) => a.orden - b.orden).pop();

  if (lastCompleted) {
    const nextInModulo = allVideos
      .filter((v) => v.moduloId === lastCompleted.moduloId && v.orden > lastCompleted.orden)
      .sort((a, b) => a.orden - b.orden)[0];
    if (nextInModulo) return NextResponse.json(buildResponse(nextInModulo, "next"));
    const currentModulo = modulos.find((m) => m.id === lastCompleted.moduloId);
    if (currentModulo) {
      const nextModulo = modulos
        .filter((m) => m.rutaId === currentModulo.rutaId && m.orden > currentModulo.orden)
        .sort((a, b) => a.orden - b.orden)[0];
      if (nextModulo) {
        const firstInModulo = allVideos
          .filter((v) => v.moduloId === nextModulo.id)
          .sort((a, b) => a.orden - b.orden)[0];
        if (firstInModulo) return NextResponse.json(buildResponse(firstInModulo, "next"));
      }
    }
  }

  const watchedIds = new Set(userProgress.map((p) => p.videoId));
  const firstUnwatched = allVideos.find((v) => !watchedIds.has(v.id));
  if (firstUnwatched) return NextResponse.json(buildResponse(firstUnwatched, "next"));

  return NextResponse.json({ type: "done" });
}
