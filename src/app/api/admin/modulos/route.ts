import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rutaId = searchParams.get("rutaId");

  if (!rutaId) {
    return NextResponse.json({ error: "rutaId requerido" }, { status: 400 });
  }

  const modulos = (await db.modulos.findMany({ rutaId: parseInt(rutaId, 10) } as any))
    .sort((a, b) => a.orden - b.orden);

  return NextResponse.json(modulos);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { rutaId, titulo, descripcion, orden, nivel } = body;

  const modulo = await db.modulos.create({
    rutaId, titulo, descripcion, orden, nivel,
  } as any);

  return NextResponse.json(modulo, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, titulo, descripcion, orden, nivel } = body;

  const modulo = await db.modulos.update(id, { titulo, descripcion, orden, nivel } as any);

  return NextResponse.json(modulo);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await db.modulos.remove(id);
  return NextResponse.json({ success: true });
}
