import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const rutas = await prisma.ruta.findMany({
    where: { activo: true },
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
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(rutas);
}
