import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";

// POST /api/admin/courses/[id]/modules — añade un módulo al final del temario.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const { title, summary } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: "El título del módulo es obligatorio" }, { status: 400 });
    }

    const formacion = await prisma.course.findUnique({
      where: { id: params.id },
      select: { id: true },
    });

    if (!formacion) {
      return NextResponse.json({ error: "Formación no encontrada" }, { status: 404 });
    }

    const cuantos = await prisma.courseModule.count({ where: { courseId: params.id } });

    const modulo = await prisma.courseModule.create({
      data: {
        courseId: params.id,
        title: title.trim(),
        summary: summary?.trim() || null,
        order: cuantos,
      },
    });

    return NextResponse.json(modulo, { status: 201 });
  } catch (error) {
    console.error("Error creando módulo:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
