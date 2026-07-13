import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const videos = (await db.videos.findMany({ activo: true } as any)).slice(0, 20);
    const modulos = await db.modulos.findAll();
    const rutas = await db.rutas.findAll();

    const data = videos.map((v) => {
      const m = modulos.find((mod) => mod.id === v.moduloId);
      const r = m ? rutas.find((ru) => ru.id === m.rutaId) : null;
      return {
        id: v.id,
        youtubeId: v.youtubeId,
        tituloPersonalizado: v.tituloPersonalizado,
        thumbnailUrl: v.thumbnailUrl,
        canalNombre: v.canalNombre,
        duracion: v.duracion,
        scoreAlexandria: v.scoreAlexandria,
        moduloNombre: m?.titulo ?? "",
        rutaNombre: r?.titulo ?? "",
        rutaSlug: r?.slug ?? "",
      };
    });

    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
