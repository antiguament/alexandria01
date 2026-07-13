import { NextRequest, NextResponse } from "next/server";
import { db, getRutasConCategorias } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const rutas = getRutasConCategorias();
  const ruta = rutas.find((r) => r.slug === slug);
  if (!ruta) {
    return NextResponse.json({ error: "Ruta no encontrada" }, { status: 404 });
  }
  const modulos = (await db.modulos.findAll())
    .filter((m) => m.rutaId === ruta.id)
    .sort((a, b) => a.orden - b.orden);
  const videos = (await db.videos.findMany({ activo: true } as any))
    .sort((a, b) => a.orden - b.orden);
  return NextResponse.json({
    ...ruta,
    modulos: modulos.map((m) => ({
      ...m,
      videos: videos.filter((v) => v.moduloId === m.id),
    })),
  });
}
