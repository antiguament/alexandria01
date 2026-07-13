import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const userId = session.user.id;
  const stats = await db.userStats.findFirst({ userId } as any);
  const allVideos = await db.videos.findMany({ activo: true } as any);
  const allConcepts = await db.videoConcepts.findAll();
  const categorias = await db.categorias.findAll();
  const rutas = await db.rutas.findAll();
  const modulos = await db.modulos.findAll();
  const allProgress = await db.userProgress.findAll();

  const categoryProgress = categorias.map((cat) => {
    const rutaIds = rutas.filter((r) => (r.categoriaIds ?? []).includes(cat.id)).map((r) => r.id);
    const moduloIds = modulos.filter((m) => rutaIds.includes(m.rutaId)).map((m) => m.id);
    const videoIds = allVideos.filter((v) => moduloIds.includes(v.moduloId)).map((v) => v.id);
    const completed = allProgress.filter(
      (p) => p.userId === userId && videoIds.includes(p.videoId) && p.completado
    ).length;
    return {
      categoriaId: cat.id,
      nombre: cat.nombre,
      icono: cat.icono,
      color: cat.color,
      totalVideos: videoIds.length,
      videosCompletados: completed,
      porcentaje: videoIds.length > 0 ? Math.round((completed / videoIds.length) * 100) : 0,
    };
  });

  return NextResponse.json({
    stats: stats ?? { totalPoints: 0, level: 1, videosCompleted: 0 },
    totalVideos: allVideos.length,
    totalConcepts: allConcepts.length,
    categoryProgress,
  });
}
