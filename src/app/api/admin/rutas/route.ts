import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const rutas = await prisma.ruta.findMany({
    include: {
      categorias: { include: { categoria: true } },
      modulos: { include: { videos: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rutas);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { titulo, slug, descripcion, icono, color, categoriaIds, activo } = body;

  const ruta = await prisma.ruta.create({
    data: {
      titulo,
      slug,
      descripcion,
      icono,
      color,
      activo,
      categorias: {
        create: (categoriaIds ?? []).map((categoriaId: number) => ({
          categoria: { connect: { id: categoriaId } },
        })),
      },
    },
    include: {
      categorias: { include: { categoria: true } },
    },
  });

  return NextResponse.json(ruta, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, titulo, slug, descripcion, icono, color, categoriaIds, activo } = body;

  await prisma.rutaCategoria.deleteMany({ where: { rutaId: id } });

  const ruta = await prisma.ruta.update({
    where: { id },
    data: {
      titulo,
      slug,
      descripcion,
      icono,
      color,
      activo,
      categorias: {
        create: (categoriaIds ?? []).map((categoriaId: number) => ({
          categoria: { connect: { id: categoriaId } },
        })),
      },
    },
    include: {
      categorias: { include: { categoria: true } },
    },
  });

  return NextResponse.json(ruta);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") ?? "", 10);

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  await prisma.ruta.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
