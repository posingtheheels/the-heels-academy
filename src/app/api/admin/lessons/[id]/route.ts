import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";
import { courseIdDeLeccion, recalcularDuracion } from "@/lib/courses";

type Params = { params: { id: string } };

// PATCH /api/admin/lessons/[id]
export async function PATCH(req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const cuerpo = await req.json();
    const datos: Record<string, unknown> = {};

    if (typeof cuerpo.title === "string" && cuerpo.title.trim()) datos.title = cuerpo.title.trim();
    if ("content" in cuerpo) datos.content = cuerpo.content || null;
    if (typeof cuerpo.free === "boolean") datos.free = cuerpo.free;
    if (typeof cuerpo.order === "number") datos.order = cuerpo.order;
    if ("videoProvider" in cuerpo) datos.videoProvider = cuerpo.videoProvider || null;
    if ("videoId" in cuerpo) datos.videoId = cuerpo.videoId?.trim() || null;

    let duracionCambia = false;
    if ("durationMin" in cuerpo) {
      const duracion = Number(cuerpo.durationMin);
      if (!Number.isInteger(duracion) || duracion < 0) {
        return NextResponse.json(
          { error: "La duración debe ser un entero de minutos" },
          { status: 400 }
        );
      }
      datos.durationMin = duracion;
      duracionCambia = true;
    }

    const leccion = await prisma.lesson.update({ where: { id: params.id }, data: datos });

    if (duracionCambia) {
      const courseId = await courseIdDeLeccion(params.id);
      if (courseId) await recalcularDuracion(courseId);
    }

    return NextResponse.json(leccion);
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Lección no encontrada" }, { status: 404 });
    }
    console.error("Error actualizando lección:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// DELETE /api/admin/lessons/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    // Se resuelve la formación ANTES de borrar: después la lección ya no existe y
    // no habría por dónde llegar a ella para recalcular la duración.
    const courseId = await courseIdDeLeccion(params.id);

    if (!courseId) {
      return NextResponse.json({ error: "Lección no encontrada" }, { status: 404 });
    }

    await prisma.lesson.delete({ where: { id: params.id } });
    await recalcularDuracion(courseId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error borrando lección:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
