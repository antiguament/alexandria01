import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const video = await db.videos.findById(parseInt(id, 10));
  if (!video) {
    return NextResponse.json({ error: "Video no encontrado" }, { status: 404 });
  }
  const modulo = video.moduloId ? await db.modulos.findById(video.moduloId) : null;
  const ruta = modulo?.rutaId ? await db.rutas.findById(modulo.rutaId) : null;
  const modulos = ruta ? (await db.modulos.findMany({ rutaId: ruta.id } as any))
    .sort((a, b) => a.orden - b.orden) : [];
  const videos = (await db.videos.findMany({ activo: true } as any))
    .sort((a, b) => a.orden - b.orden);
  return NextResponse.json({
    ...video,
    modulo: modulo ? {
      ...modulo,
      ruta: ruta ? {
        ...ruta,
        modulos: modulos.map((m) => ({
          ...m,
          videos: videos.filter((v) => v.moduloId === m.id),
        })),
      } : null,
    } : null,
  });
}
