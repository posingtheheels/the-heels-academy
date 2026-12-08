import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bloquearSiNoEsAdmin } from "@/lib/admin-auth";
import { generarSlug } from "@/lib/courses";

// GET /api/admin/courses — listado para el panel, con recuentos.
export async function GET() {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const formaciones = await prisma.course.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      include: {
        _count: { select: { modules: true, enrollments: true } },
        modules: { select: { _count: { select: { lessons: true } } } },
      },
    });

    // El recuento de lecciones no sale de un _count directo porque cuelgan del
    // módulo, no de la formación: se suman aquí para no obligar al panel a hacerlo.
    const conLecciones = formaciones.map(({ modules, ...formacion }) => ({
      ...formacion,
      totalModulos: formacion._count.modules,
      totalLecciones: modules.reduce((suma, m) => suma + m._count.lessons, 0),
      totalMatriculas: formacion._count.enrollments,
    }));

    return NextResponse.json(conLecciones);
  } catch (error) {
    console.error("Error listando formaciones:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// POST /api/admin/courses — crea una formación en borrador.
export async function POST(req: NextRequest) {
  const noAutorizado = await bloquearSiNoEsAdmin();
  if (noAutorizado) return noAutorizado;

  try {
    const { title, subtitle, description, price, level } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: "El título es obligatorio" }, { status: 400 });
    }

    const precio = Number(price);
    if (!Number.isFinite(precio) || precio < 0) {
      return NextResponse.json({ error: "El precio debe ser un número válido" }, { status: 400 });
    }

    // Un título sin letras latinas deja el slug vacío; en ese caso lo genera Prisma
    // con el cuid, que siempre es único y válido en una URL.
    const base = generarSlug(title) || `formacion-${Date.now()}`;
    let slug = base;
    let intento = 2;
    while (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${base}-${intento++}`;
    }

    const formacion = await prisma.course.create({
      data: {
        slug,
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        description: description?.trim() || "",
        price: precio,
        level: level || "TODOS",
        // Nace siempre en borrador: no se publica nada por accidente.
        published: false,
      },
    });

    return NextResponse.json(formacion, { status: 201 });
  } catch (error) {
    console.error("Error creando formación:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
