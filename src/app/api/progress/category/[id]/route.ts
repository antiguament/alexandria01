import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const categoriaId = parseInt(id, 10);

  const rutas = (await db.rutas.findAll()).filter((r) => (r.categoriaIds ?? []).includes(categoriaId));
  const modulos = await db.modulos.findAll();
  const videos = await db.videos.findMany({ activo: true } as any);

  const rutaIds = rutas.map((r) => r.id);
  const moduloIds = modulos.filter((m) => rutaIds.includes(m.rutaId)).map((m) => m.id);
  const allVideoIds = videos.filter((v) => moduloIds.includes(v.moduloId)).map((v) => v.id);
  const totalVideos = allVideoIds.length;

  const allProgress = await db.userProgress.findAll();
  const completed = allProgress.filter(
    (p) => p.userId === session.user.id && allVideoIds.includes(p.videoId) && p.completado
  ).length;

  return NextResponse.json({
    categoriaId,
    totalVideos,
    videosCompletados: completed,
    porcentaje: totalVideos > 0 ? Math.round((completed / totalVideos) * 100) : 0,
  });
}
