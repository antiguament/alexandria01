import { NextResponse } from "next/server";
import { db, getRutasConCategorias } from "@/lib/db";

export async function GET() {
  const rutas = getRutasConCategorias();
  const modulos = await db.modulos.findAll();
  const videos = await db.videos.findMany({ activo: true } as any);
  const data = rutas.map((r) => ({
    ...r,
    modulos: modulos
      .filter((m) => m.rutaId === r.id)
      .sort((a, b) => a.orden - b.orden)
      .map((m) => ({
        ...m,
        videos: videos.filter((v) => v.moduloId === m.id).sort((a, b) => a.orden - b.orden),
      })),
  }));
  return NextResponse.json(data);
}
