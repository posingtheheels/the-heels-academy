import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";
import { generarSlug } from "@/lib/courses";

type Params = { params: { id: string } };

// GET /api/admin/courses/[id] — formación completa con su temario ordenado.
export async function GET(_req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const formacion = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              include: { resources: true },
            },
          },
        },
        _count: { select: { enrollments: true } },
      },
    });

    if (!formacion) {
      return NextResponse.json({ error: "Formación no encontrada" }, { status: 404 });
    }

    return NextResponse.json(formacion);
  } catch (error) {
    console.error("Error obteniendo formación:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// PATCH /api/admin/courses/[id]
export async function PATCH(req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const cuerpo = await req.json();
    const datos: Record<string, unknown> = {};

    if (typeof cuerpo.title === "string" && cuerpo.title.trim()) datos.title = cuerpo.title.trim();
    if ("subtitle" in cuerpo) datos.subtitle = cuerpo.subtitle?.trim() || null;
    if (typeof cuerpo.description === "string") datos.description = cuerpo.description;
    if ("coverImage" in cuerpo) datos.coverImage = cuerpo.coverImage || null;
    if (typeof cuerpo.level === "string") datos.level = cuerpo.level;
    if (typeof cuerpo.featured === "boolean") datos.featured = cuerpo.featured;
    if (typeof cuerpo.order === "number") datos.order = cuerpo.order;
    if ("stripePriceId" in cuerpo) datos.stripePriceId = cuerpo.stripePriceId || null;

    if ("price" in cuerpo) {
      const precio = Number(cuerpo.price);
      if (!Number.isFinite(precio) || precio < 0) {
        return NextResponse.json({ error: "El precio debe ser un número válido" }, { status: 400 });
      }
      datos.price = precio;
    }

    if ("compareAtPrice" in cuerpo) {
      const tachado = cuerpo.compareAtPrice === null ? null : Number(cuerpo.compareAtPrice);
      if (tachado !== null && (!Number.isFinite(tachado) || tachado < 0)) {
        return NextResponse.json({ error: "El precio tachado no es válido" }, { status: 400 });
      }
      datos.compareAtPrice = tachado;
    }

    // El slug forma parte de la URL pública: se puede cambiar a mano, pero se
    // normaliza y se comprueba que no choque con otra formación.
    if (typeof cuerpo.slug === "string" && cuerpo.slug.trim()) {
      const slug = generarSlug(cuerpo.slug);
      if (!slug) {
        return NextResponse.json({ error: "El slug no es válido" }, { status: 400 });
      }
      const ocupado = await prisma.course.findUnique({ where: { slug }, select: { id: true } });
      if (ocupado && ocupado.id !== params.id) {
        return NextResponse.json({ error: "Ya hay otra formación con ese slug" }, { status: 409 });
      }
      datos.slug = slug;
    }

    // Publicar exige contenido: sin lecciones, la alumna pagaría por una ficha vacía.
    if (typeof cuerpo.published === "boolean") {
      if (cuerpo.published) {
        const lecciones = await prisma.lesson.count({ where: { module: { courseId: params.id } } });
        if (lecciones === 0) {
          return NextResponse.json(
            { error: "No se puede publicar una formación sin lecciones" },
            { status: 400 }
          );
        }
      }
      datos.published = cuerpo.published;
    }

    const formacion = await prisma.course.update({ where: { id: params.id }, data: datos });
    return NextResponse.json(formacion);
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Formación no encontrada" }, { status: 404 });
    }
    console.error("Error actualizando formación:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// DELETE /api/admin/courses/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    // Borrar una formación con matrículas dejaría a alumnas que han pagado sin lo
    // que compraron. Para retirarla de la venta está `published: false`.
    const matriculas = await prisma.enrollment.count({ where: { courseId: params.id } });
    if (matriculas > 0) {
      return NextResponse.json(
        {
          error: `No se puede borrar: hay ${matriculas} alumna(s) matriculada(s). Despublícala en su lugar.`,
        },
        { status: 409 }
      );
    }

    // Módulos, lecciones y recursos caen en cascada por el esquema.
    await prisma.course.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Formación no encontrada" }, { status: 404 });
    }
    console.error("Error borrando formación:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
