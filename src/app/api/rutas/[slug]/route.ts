import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const ruta = await prisma.ruta.findUnique({
    where: { slug },
    include: {
      categorias: {
        include: { categoria: true },
      },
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
  });

  if (!ruta) {
    return NextResponse.json({ error: "Ruta no encontrada" }, { status: 404 });
  }

  return NextResponse.json(ruta);
}
