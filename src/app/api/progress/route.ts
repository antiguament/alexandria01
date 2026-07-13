import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const stats = await prisma.userStats.findUnique({
    where: { userId: session.user.id },
  });

  const totalVideos = await prisma.video.count({ where: { activo: true } });

  const totalConcepts = await prisma.videoConcept.count();

  const userId = session.user!.id;

  const progressPerCategoria = await prisma.categoria.findMany({
    where: { parentId: { not: null } },
    include: {
      rutas: {
        include: {
          ruta: {
            include: {
              modulos: {
                include: {
                  videos: { where: { activo: true }, select: { id: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  const categoryProgress = await Promise.all(
    progressPerCategoria.map(async (cat) => {
      const videoIds = cat.rutas.flatMap((rc) =>
        rc.ruta.modulos.flatMap((m) => m.videos.map((v) => v.id))
      );
      const completed = await prisma.userProgress.count({
        where: {
          userId,
          videoId: { in: videoIds },
          status: "completado",
        },
      });
      return {
        categoriaId: cat.id,
        nombre: cat.nombre,
        icono: cat.icono,
        color: cat.color,
        totalVideos: videoIds.length,
        videosCompletados: completed,
        porcentaje: videoIds.length > 0 ? Math.round((completed / videoIds.length) * 100) : 0,
      };
    })
  );

  return NextResponse.json({
    stats: stats ?? { totalPoints: 0, level: 1, videosCompleted: 0 },
    totalVideos,
    totalConcepts,
    categoryProgress,
  });
}
