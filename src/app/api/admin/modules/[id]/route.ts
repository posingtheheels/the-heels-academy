import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";
import { recalcularDuracion } from "@/lib/courses";

type Params = { params: { id: string } };

// PATCH /api/admin/modules/[id]
export async function PATCH(req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const cuerpo = await req.json();
    const datos: Record<string, unknown> = {};

    if (typeof cuerpo.title === "string" && cuerpo.title.trim()) datos.title = cuerpo.title.trim();
    if ("summary" in cuerpo) datos.summary = cuerpo.summary?.trim() || null;
    if (typeof cuerpo.order === "number") datos.order = cuerpo.order;

    const modulo = await prisma.courseModule.update({ where: { id: params.id }, data: datos });
    return NextResponse.json(modulo);
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Módulo no encontrado" }, { status: 404 });
    }
    console.error("Error actualizando módulo:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// DELETE /api/admin/modules/[id] — se lleva sus lecciones por cascada.
export async function DELETE(_req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const modulo = await prisma.courseModule.findUnique({
      where: { id: params.id },
      select: { courseId: true },
    });

    if (!modulo) {
      return NextResponse.json({ error: "Módulo no encontrado" }, { status: 404 });
    }

    await prisma.courseModule.delete({ where: { id: params.id } });

    // Al irse sus lecciones cambia la duración total de la formación.
    await recalcularDuracion(modulo.courseId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error borrando módulo:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
