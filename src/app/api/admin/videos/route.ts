import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    moduloId,
    youtubeId,
    tituloPersonalizado,
    resumen,
    notasTecnicas,
    canalNombre,
    canalUrl,
    duracion,
    thumbnailUrl,
    orden,
  } = body;

  const video = await db.videos.create({
    moduloId,
    youtubeId,
    tituloPersonalizado,
    resumen,
    notasTecnicas,
    canalNombre,
    canalUrl,
    duracion,
    thumbnailUrl,
    orden,
    activo: true,
  } as any);

  return NextResponse.json(video, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...data } = body;

  const video = await db.videos.update(id, data as any);

  return NextResponse.json(video);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await db.videos.remove(id);
  return NextResponse.json({ success: true });
}
