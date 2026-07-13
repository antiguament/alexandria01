import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const userId = session.user.id;

  const lastIncomplete = await prisma.userProgress.findFirst({
    where: { userId, status: "viendo" },
    orderBy: { id: "desc" },
    include: {
      video: {
        include: {
          modulo: {
            include: {
              ruta: { select: { id: true, titulo: true, slug: true } },
            },
          },
        },
      },
    },
  });

  if (lastIncomplete) {
    const v = lastIncomplete.video;
    return NextResponse.json({
      type: "continue",
      videoId: v.id,
      youtubeId: v.youtubeId,
      titulo: v.tituloPersonalizado,
      thumbnailUrl: v.thumbnailUrl,
      duracion: v.duracion,
      moduloTitulo: v.modulo.titulo,
      rutaTitulo: v.modulo.ruta.titulo,
      rutaSlug: v.modulo.ruta.slug,
    });
  }

  const lastCompleted = await prisma.userProgress.findFirst({
    where: { userId, status: "completado" },
    orderBy: { id: "desc" },
    include: {
      video: { select: { moduloId: true, orden: true } },
    },
  });

  if (lastCompleted) {
    const nextVideo = await prisma.video.findFirst({
      where: {
        moduloId: lastCompleted.video.moduloId,
        activo: true,
        orden: { gt: lastCompleted.video.orden },
      },
      orderBy: { orden: "asc" },
      include: {
        modulo: {
          include: {
            ruta: { select: { id: true, titulo: true, slug: true } },
          },
        },
      },
    });

    if (nextVideo) {
      return NextResponse.json({
        type: "next",
        videoId: nextVideo.id,
        youtubeId: nextVideo.youtubeId,
        titulo: nextVideo.tituloPersonalizado,
        thumbnailUrl: nextVideo.thumbnailUrl,
        duracion: nextVideo.duracion,
        moduloTitulo: nextVideo.modulo.titulo,
        rutaTitulo: nextVideo.modulo.ruta.titulo,
        rutaSlug: nextVideo.modulo.ruta.slug,
      });
    }
  }

  const firstUnwatched = await prisma.video.findFirst({
    where: {
      activo: true,
      userProgress: { none: { userId } },
    },
    orderBy: [{ modulo: { rutaId: "asc" } }, { modulo: { orden: "asc" } }, { orden: "asc" }],
    include: {
      modulo: {
        include: {
          ruta: { select: { id: true, titulo: true, slug: true } },
        },
      },
    },
  });

  if (firstUnwatched) {
    return NextResponse.json({
      type: "next",
      videoId: firstUnwatched.id,
      youtubeId: firstUnwatched.youtubeId,
      titulo: firstUnwatched.tituloPersonalizado,
      thumbnailUrl: firstUnwatched.thumbnailUrl,
      duracion: firstUnwatched.duracion,
      moduloTitulo: firstUnwatched.modulo.titulo,
      rutaTitulo: firstUnwatched.modulo.ruta.titulo,
      rutaSlug: firstUnwatched.modulo.ruta.slug,
    });
  }

  return NextResponse.json({ type: "done" });
}
