import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";
import { recalcularDuracion } from "@/lib/courses";

// POST /api/admin/modules/[id]/lessons — añade una lección al final del módulo.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const { title, content, durationMin, free, videoProvider, videoId } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: "El título de la lección es obligatorio" }, { status: 400 });
    }

    const duracion = Number(durationMin ?? 0);
    if (!Number.isInteger(duracion) || duracion < 0) {
      return NextResponse.json({ error: "La duración debe ser un entero de minutos" }, { status: 400 });
    }

    const modulo = await prisma.courseModule.findUnique({
      where: { id: params.id },
      select: { courseId: true },
    });

    if (!modulo) {
      return NextResponse.json({ error: "Módulo no encontrado" }, { status: 404 });
    }

    const cuantas = await prisma.lesson.count({ where: { moduleId: params.id } });

    const leccion = await prisma.lesson.create({
      data: {
        moduleId: params.id,
        title: title.trim(),
        content: content?.trim() || null,
        durationMin: duracion,
        free: free === true,
        videoProvider: videoProvider || null,
        videoId: videoId?.trim() || null,
        order: cuantas,
      },
    });

    await recalcularDuracion(modulo.courseId);

    return NextResponse.json(leccion, { status: 201 });
  } catch (error) {
    console.error("Error creando lección:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
