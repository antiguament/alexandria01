import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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

  const rutas = await prisma.ruta.findMany({
    where: {
      categorias: { some: { categoriaId } },
      activo: true,
    },
    include: {
      modulos: {
        include: {
          videos: {
            where: { activo: true },
            select: { id: true, tituloPersonalizado: true },
          },
        },
      },
    },
  });

  const allVideoIds = rutas.flatMap((r) => r.modulos.flatMap((m) => m.videos.map((v) => v.id)));
  const totalVideos = allVideoIds.length;

  const completed = await prisma.userProgress.count({
    where: {
      userId: session.user.id,
      videoId: { in: allVideoIds },
      status: "completado",
    },
  });

  return NextResponse.json({
    categoriaId,
    totalVideos,
    videosCompletados: completed,
    porcentaje: totalVideos > 0 ? Math.round((completed / totalVideos) * 100) : 0,
  });
}
