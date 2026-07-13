import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rutaId = searchParams.get("rutaId");

  if (!rutaId) {
    return NextResponse.json({ error: "rutaId requerido" }, { status: 400 });
  }

  const modulos = await prisma.modulo.findMany({
    where: { rutaId: parseInt(rutaId, 10) },
    orderBy: { orden: "asc" },
  });

  return NextResponse.json(modulos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { rutaId, titulo, descripcion, orden, nivel } = body;

  const modulo = await prisma.modulo.create({
    data: { rutaId, titulo, descripcion, orden, nivel },
  });

  return NextResponse.json(modulo, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, titulo, descripcion, orden, nivel } = body;

  const modulo = await prisma.modulo.update({
    where: { id },
    data: { titulo, descripcion, orden, nivel },
  });

  return NextResponse.json(modulo);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await prisma.modulo.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
