import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const videos = await prisma.video.findMany({
      where: { activo: true },
      include: {
        modulo: {
          include: {
            ruta: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const data = videos.map((v) => ({
      id: v.id,
      youtubeId: v.youtubeId,
      tituloPersonalizado: v.tituloPersonalizado,
      thumbnailUrl: v.thumbnailUrl,
      canalNombre: v.canalNombre,
      duracion: v.duracion,
      scoreAlexandria: v.scoreAlexandria,
      moduloNombre: v.modulo.titulo,
      rutaNombre: v.modulo.ruta.titulo,
      rutaSlug: v.modulo.ruta.slug,
    }));

    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
