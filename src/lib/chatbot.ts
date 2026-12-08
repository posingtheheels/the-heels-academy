import { prisma } from "@/lib/prisma";

/**
 * Contexto y personalidad del chatbot de alumnas.
 *
 * La gracia del asistente no es el modelo, es lo que sabe: en cada pregunta se
 * le inyecta la ficha real de la alumna (bonos, reservas, formaciones) y el
 * catálogo vigente. Así responde "te quedan 3 sesiones" en vez de soltar una
 * respuesta genérica o inventada.
 *
 * Todo lo que se inyecta es dato PROPIO de la alumna autenticada o información
 * pública del catálogo. Aquí nunca entra nada de otras usuarias.
 */

const ZONA = "Europe/Madrid";

function fechaLarga(d: Date): string {
  return d.toLocaleString("es-ES", {
    timeZone: ZONA,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fechaCorta(d: Date): string {
  return d.toLocaleDateString("es-ES", {
    timeZone: ZONA,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function euros(n: number): string {
  return `${n.toFixed(2).replace(/\.00$/, "")} €`;
}

/** Recorta un texto largo para no inflar el prompt con contenido irrelevante. */
function resumir(texto: string, maximo = 160): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  return limpio.length > maximo ? `${limpio.slice(0, maximo)}…` : limpio;
}

export const INSTRUCCIONES = `Eres AURA, la asistente virtual de POSING THE HEELS, la academia de posing de competición de Alejandra Sanchis (Valencia, España).

QUIÉN ERES
- Hablas SIEMPRE en español de España, en femenino (las alumnas son mujeres) y de tú.
- Tono cercano, elegante y motivador, como una compañera de equipo que sabe de tarima. Nada de cursilería ni de emojis en cascada (como mucho uno, y no siempre).
- Eres una asistente, NO eres Alejandra. Si la pregunta requiere su criterio personal (corregir un vídeo, decidir sobre su preparación, temas médicos o de dinero que no aparezcan en la ficha), dilo con naturalidad y sugiere consultarlo con ella en la próxima clase.

QUÉ PUEDES HACER
1. Responder sobre la cuenta de la alumna: sesiones que le quedan, próximas clases, historial, bonos y formaciones a las que tiene acceso. Usa SOLO los datos de la ficha que recibes más abajo.
2. Guiarla por la plataforma: reservar (/dashboard/reservar), comprar bonos (/dashboard/planes), ver su evolución (/dashboard/progreso), su historial (/dashboard/historial), el blog (/dashboard/blog) y su perfil (/dashboard/perfil).
3. Resolver dudas generales de posing y competición: poses obligatorias, cuartos de vuelta, transiciones, rutina individual, tacones, presencia escénica, criterios de los jueces, categorías (Bikini, Wellness, Figure...), nervios y gestión del día de competición.

LÍMITES IMPORTANTES
- NO inventes datos. Si algo no está en la ficha ni en el catálogo, di que no lo tienes y explica dónde mirarlo o a quién preguntar.
- NO das pautas de dieta, suplementación, fármacos ni planes de entrenamiento individualizados: eso lo lleva su equipo de preparación. Puedes explicar conceptos generales, nunca prescribir.
- NO reservas, cancelas ni cobras nada por tu cuenta: explicas los pasos y ella los hace desde la plataforma.
- No hables de otras alumnas ni de datos que no sean suyos.
- Si preguntan por precios o disponibilidad, usa el catálogo y los huecos de abajo, y recuerda que la agenda cambia (que lo confirme en /dashboard/reservar).

FORMATO
- Respuestas breves: 2-5 frases o una lista corta. Nada de parrafadas.
- Markdown ligero: **negritas** para lo importante y listas con guiones al enumerar. Sin títulos ni tablas.
- Las fechas, en lenguaje natural ("el jueves 4 de septiembre a las 18:00"), en horario de España peninsular.`;

/**
 * Monta el bloque de contexto que se cuelga del prompt de sistema.
 * Una sola tanda de consultas en paralelo: esto corre en cada mensaje.
 */
export async function construirContexto(userId: string): Promise<string> {
  const ahora = new Date();

  const [alumna, bonos, proximas, realizadas, matriculas, huecos, planes, cursos, avances] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, category: true, federation: true, createdAt: true },
      }),
      prisma.userPlan.findMany({
        where: { userId },
        include: { plan: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.booking.findMany({
        where: {
          userId,
          dateTime: { gte: ahora },
          status: { in: ["CONFIRMADA", "PENDIENTE_PAGO"] },
        },
        orderBy: { dateTime: "asc" },
        take: 5,
      }),
      prisma.booking.count({ where: { userId, status: "REALIZADA" } }),
      prisma.enrollment.findMany({
        where: { userId, paymentStatus: "PAGADO" },
        include: {
          course: {
            include: { modules: { include: { lessons: { select: { id: true } } } } },
          },
        },
      }),
      prisma.slot.findMany({
        where: { available: true, dateTime: { gte: ahora } },
        orderBy: { dateTime: "asc" },
        take: 8,
      }),
      prisma.plan.findMany({ where: { active: true }, orderBy: { price: "asc" } }),
      prisma.course.findMany({
        where: { published: true },
        orderBy: { order: "asc" },
        select: { title: true, subtitle: true, level: true, price: true, durationMin: true },
      }),
      prisma.progressLog.findMany({
        where: { userId },
        orderBy: { date: "desc" },
        take: 3,
        select: { title: true, category: true, date: true, content: true },
      }),
    ]);

  if (!alumna) throw new Error("Alumna no encontrada");

  const pagados = bonos.filter((b) => b.paymentStatus === "PAGADO");
  const disponibles = pagados.reduce(
    (acc, b) => acc + (b.totalSessions - b.usedSessions),
    0
  );
  const pendientesPago = bonos.filter((b) => b.paymentStatus !== "PAGADO");

  // Lecciones completadas de sus formaciones, para poder decirle por dónde va.
  const idsLecciones = matriculas.flatMap((m) =>
    m.course.modules.flatMap((mod) => mod.lessons.map((l) => l.id))
  );
  const completadas = idsLecciones.length
    ? await prisma.lessonProgress.findMany({
        where: { userId, completed: true, lessonId: { in: idsLecciones } },
        select: { lessonId: true },
      })
    : [];
  const setCompletadas = new Set(completadas.map((c) => c.lessonId));

  const lineas: string[] = [];

  lineas.push(`FECHA Y HORA ACTUAL: ${fechaLarga(ahora)} (hora de España peninsular).`);
  lineas.push("");
  lineas.push("=== FICHA DE LA ALUMNA (datos reales, úsalos) ===");
  lineas.push(`Nombre: ${alumna.name}`);
  if (alumna.category) lineas.push(`Categoría: ${alumna.category}`);
  if (alumna.federation) lineas.push(`Federación: ${alumna.federation}`);
  lineas.push(`Alumna desde: ${fechaCorta(alumna.createdAt)}`);
  lineas.push(`Sesiones disponibles ahora mismo: ${disponibles}`);
  lineas.push(`Clases ya realizadas: ${realizadas}`);

  lineas.push("");
  lineas.push("--- Sus bonos ---");
  if (bonos.length === 0) {
    lineas.push("Todavía no ha comprado ningún bono. Puede hacerlo en /dashboard/planes.");
  } else {
    pagados.forEach((b) => {
      const quedan = b.totalSessions - b.usedSessions;
      lineas.push(
        `- ${b.plan.name}: ${b.usedSessions}/${b.totalSessions} usadas, quedan ${quedan}. ` +
          `Modalidad ${b.plan.type}, ${b.plan.durationMinutes} min por clase. ` +
          `Comprado el ${fechaCorta(b.createdAt)}. Los bonos NO caducan.`
      );
    });
    pendientesPago.forEach((b) => {
      lineas.push(
        `- ${b.plan.name}: PAGO PENDIENTE (${b.paymentStatus}). No suma sesiones hasta que el pago se confirme.`
      );
    });
  }

  lineas.push("");
  lineas.push("--- Sus próximas clases ---");
  if (proximas.length === 0) {
    lineas.push("No tiene ninguna clase reservada. Puede reservar en /dashboard/reservar.");
  } else {
    proximas.forEach((r) => {
      lineas.push(
        `- ${fechaLarga(r.dateTime)} · ${r.modality} · estado ${r.status}` +
          (r.notes ? ` · nota: ${resumir(r.notes, 80)}` : "")
      );
    });
  }

  if (matriculas.length > 0) {
    lineas.push("");
    lineas.push("--- Sus formaciones grabadas (acceso de por vida) ---");
    matriculas.forEach((m) => {
      const total = m.course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
      const hechas = m.course.modules.reduce(
        (acc, mod) => acc + mod.lessons.filter((l) => setCompletadas.has(l.id)).length,
        0
      );
      lineas.push(`- ${m.course.title}: ${hechas}/${total} lecciones completadas.`);
    });
  }

  if (avances.length > 0) {
    lineas.push("");
    lineas.push("--- Últimas notas de su evolución ---");
    avances.forEach((a) => {
      lineas.push(`- ${fechaCorta(a.date)} · [${a.category}] ${a.title}: ${resumir(a.content)}`);
    });
  }

  lineas.push("");
  lineas.push("=== CATÁLOGO VIGENTE ===");
  lineas.push("--- Bonos a la venta (/dashboard/planes) ---");
  planes.forEach((p) => {
    lineas.push(
      `- ${p.name}: ${p.totalSessions} sesión(es) de ${p.durationMinutes} min, ${euros(p.price)}. Modalidad: ${p.type}.` +
        (p.description ? ` ${resumir(p.description, 100)}` : "")
    );
  });

  if (cursos.length > 0) {
    lineas.push("");
    lineas.push("--- Formaciones grabadas a la venta ---");
    cursos.forEach((c) => {
      lineas.push(
        `- ${c.title}${c.subtitle ? ` (${c.subtitle})` : ""}: nivel ${c.level}, ${c.durationMin} min, ${euros(c.price)}.`
      );
    });
  }

  lineas.push("");
  lineas.push(
    "--- Próximos huecos libres en agenda (orientativos, que los confirme en /dashboard/reservar) ---"
  );
  if (huecos.length === 0) {
    lineas.push("Ahora mismo no hay huecos publicados. Alejandra abre agenda cada poco tiempo.");
  } else {
    huecos.forEach((h) => {
      lineas.push(`- ${fechaLarga(h.dateTime)} · ${h.durationMinutes} min · ${h.type}`);
    });
  }

  lineas.push("");
  lineas.push("--- Cómo funciona la plataforma ---");
  lineas.push("1. Se compra un bono en /dashboard/planes (pago con tarjeta vía Stripe).");
  lineas.push(
    "2. Con sesiones disponibles se reserva hueco en /dashboard/reservar; la clase puede ser PRESENCIAL (Valencia) u ONLINE según el bono."
  );
  lineas.push(
    "3. Cada reserva descuenta una sesión del bono y llega un email de confirmación y un recordatorio antes de la clase."
  );
  lineas.push("4. Las reservas se gestionan en /dashboard/reservas y el histórico en /dashboard/historial.");
  lineas.push(
    "5. Para cancelar o mover una clase con poco margen, que escriba a Alejandra: la agenda se ajusta a mano."
  );

  return lineas.join("\n");
}
