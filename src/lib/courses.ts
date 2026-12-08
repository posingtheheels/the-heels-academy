import { prisma } from "@/lib/prisma";

/**
 * Convierte un título en slug: "Peak Week & Backstage" → "peak-week-backstage".
 *
 * El NFD separa cada letra acentuada en letra base + marca combinante, y el
 * filtro de no-ASCII se lleva las marcas dejando la base: "Nutrición" → "nutricion".
 * Se hace así, y no con un rango de diacríticos, porque ese rango son caracteres
 * invisibles en el fuente y cualquier editor que normalice el fichero los rompe.
 *
 * Puede devolver cadena vacía si el título no tiene ni una letra latina; quien
 * llame debe tener preparado un recambio.
 */
export function generarSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Course.durationMin es un cacheo de la suma de sus lecciones: se muestra en el
 * catálogo y en la ficha, y recalcularlo en cada listado sería una consulta por
 * formación. Hay que llamar a esto cada vez que se cree, se borre o cambie de
 * duración una lección.
 */
export async function recalcularDuracion(courseId: string): Promise<number> {
  const lecciones = await prisma.lesson.findMany({
    where: { module: { courseId } },
    select: { durationMin: true },
  });

  const total = lecciones.reduce((suma, l) => suma + l.durationMin, 0);

  await prisma.course.update({
    where: { id: courseId },
    data: { durationMin: total },
  });

  return total;
}

/** Devuelve el courseId al que pertenece una lección, o null si no existe. */
export async function courseIdDeLeccion(lessonId: string): Promise<string | null> {
  const leccion = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { module: { select: { courseId: true } } },
  });

  return leccion?.module.courseId ?? null;
}
