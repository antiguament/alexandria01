import { NextRequest, NextResponse } from "next/server";
import { db, getRutasConCategorias } from "@/lib/db";

export async function GET() {
  const rutas = getRutasConCategorias();
  const modulos = await db.modulos.findAll();
  const videos = await db.videos.findAll();
  const data = rutas.map((r) => ({
    ...r,
    modulos: modulos.filter((m) => m.rutaId === r.id).map((m) => ({
      ...m,
      videos: videos.filter((v) => v.moduloId === m.id),
    })),
  }));
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { titulo, slug, descripcion, icono, color, categoriaIds } = body;

  const ruta = await db.rutas.create({
    titulo, slug, descripcion, icono, color, categoriaIds: categoriaIds ?? [],
  } as any);

  return NextResponse.json(ruta, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, titulo, slug, descripcion, icono, color, categoriaIds } = body;

  const ruta = await db.rutas.update(id, {
    titulo, slug, descripcion, icono, color, categoriaIds: categoriaIds ?? [],
  } as any);

  return NextResponse.json(ruta);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await db.rutas.remove(id);
  return NextResponse.json({ success: true });
}
