import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

  const video = await prisma.video.create({
    data: {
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
    },
  });

  return NextResponse.json(video, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...data } = body;

  const video = await prisma.video.update({
    where: { id },
    data,
  });

  return NextResponse.json(video);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await prisma.video.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
