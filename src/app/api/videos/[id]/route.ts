import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const video = await prisma.video.findUnique({
    where: { id: parseInt(id, 10) },
    include: {
      modulo: {
        include: {
          ruta: {
            include: {
              modulos: {
                include: {
                  videos: {
                    where: { activo: true },
                    orderBy: { orden: "asc" },
                  },
                },
                orderBy: { orden: "asc" },
              },
            },
          },
        },
      },
    },
  });

  if (!video) {
    return NextResponse.json({ error: "Video no encontrado" }, { status: 404 });
  }

  return NextResponse.json(video);
}
