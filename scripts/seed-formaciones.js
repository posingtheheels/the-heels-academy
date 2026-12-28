/**
 * Carga el temario de las tres formaciones de Formación Academy.
 *
 * Fuente de verdad: docs/guion-grabacion (el guion de producción). Si cambia un
 * título o una duración allí, cámbialo aquí también — o al revés, pero que no
 * diverjan.
 *
 * Crea solo la ESTRUCTURA: módulos y lecciones con su duración prevista y su
 * marca de gratuita. Los vídeos y los textos se rellenan desde /admin/formaciones
 * según se van grabando. Las tres nacen en BORRADOR: no son visibles para nadie.
 *
 * Uso:
 *   node scripts/seed-formaciones.js
 *   node scripts/seed-formaciones.js --solo peak-week-backstage
 *   node scripts/seed-formaciones.js --reset            # rehace los temarios
 *
 * --reset NO borra las formaciones, solo sus módulos y lecciones, y se niega a
 * tocar una formación que ya tenga alumnas matriculadas.
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const RESET = process.argv.includes('--reset');
const SOLO = (() => {
  const i = process.argv.indexOf('--solo');
  return i !== -1 ? process.argv[i + 1] : null;
})();

const CATALOGO = [
  {
    slug: 'peak-week-backstage',
    title: 'Peak Week & Backstage',
    subtitle: 'La última semana, sin improvisar',
    description:
      'Todo lo que pasa desde siete días antes de subir a tarima hasta que bajas de ella. ' +
      'Protocolo de la semana, tanning, cronometraje del día y qué hacer entre prejudging y finales. ' +
      'La formación más corta y la más urgente: si tienes fecha de competición, empieza por aquí.',
    level: 'TODOS',
    price: 29,
    modulos: [
      {
        title: 'La semana previa',
        summary: 'Qué tocar y qué no en los siete días que más se sobreactúan.',
        lessons: [
          { title: 'Qué es de verdad la peak week', durationMin: 8, free: true },
          { title: 'Agua, sodio y carbohidratos: qué mover y qué no', durationMin: 10 },
          { title: 'Errores que arruinan una semana buena', durationMin: 7 },
        ],
      },
      {
        title: 'Tanning y puesta a punto',
        summary: 'El acabado: capas, tiempos y la lista de lo que no puede faltar.',
        lessons: [
          { title: 'Calendario de tanning: cuándo y cuántas capas', durationMin: 9 },
          { title: 'Uñas, pelo, joyas y bikini: la lista definitiva', durationMin: 7 },
        ],
      },
      {
        title: 'El día de la competición',
        summary: 'De la alarma a la última comparativa, minuto a minuto.',
        lessons: [
          { title: 'Timing del día: de la alarma al prejudging', durationMin: 8 },
          { title: 'Backstage: pump up, aceite y últimos retoques', durationMin: 7 },
          { title: 'Entre prejudging y finales', durationMin: 5 },
        ],
      },
    ],
  },

  {
    slug: 'rutina-individual',
    title: 'Rutina Individual',
    subtitle: 'De una lista de poses a una interpretación',
    description:
      'Cómo se construye una rutina que se recuerda: elegir la música y mapear sus acentos, ' +
      'escoger tus cinco poses fuertes, resolver las transiciones y usar el espacio de la tarima. ' +
      'Termina donde empieza lo difícil: dejar de ejecutar pasos y empezar a interpretar.',
    level: 'INTERMEDIO',
    price: 39,
    modulos: [
      {
        title: 'Qué es una rutina que funciona',
        summary: 'Qué se valora de verdad y qué la hunde.',
        lessons: [
          { title: 'Para qué sirve la rutina y qué se valora', durationMin: 6, free: true },
          { title: 'Anatomía de una rutina de 60 y de 90 segundos', durationMin: 7 },
          { title: 'Los cinco errores que la hunden', durationMin: 7 },
        ],
      },
      {
        title: 'La música',
        summary: 'Elegir el tema, cortarlo y mapear sus acentos.',
        lessons: [
          { title: 'Elegir tema: tempo, cortes y duración', durationMin: 7 },
          { title: 'Editar y marcar los acentos', durationMin: 7 },
          { title: 'Formatos y cómo entregarla a la organización', durationMin: 6 },
        ],
      },
      {
        title: 'Construir la coreografía',
        summary: 'Poses, transiciones, espacio, apertura y cierre.',
        lessons: [
          { title: 'Elegir tus cinco poses fuertes', durationMin: 7 },
          { title: 'Transiciones: cómo se va de una pose a otra', durationMin: 8 },
          { title: 'Uso del espacio y cambios de nivel', durationMin: 7 },
          { title: 'Apertura y cierre', durationMin: 6 },
        ],
      },
      {
        title: 'Interpretar, no ejecutar',
        summary: 'De parecer que recuerdas pasos a parecer que actúas.',
        lessons: [
          { title: 'Presencia: mirada y proyección', durationMin: 7 },
          { title: 'Ensayo: de robótico a natural', durationMin: 8 },
          { title: 'Adaptarse a la tarima real el día de competición', durationMin: 7 },
        ],
      },
    ],
  },

  {
    slug: 'fundamentos-del-posing',
    title: 'Fundamentos del Posing',
    subtitle: 'Las bases que deciden el primer corte',
    description:
      'La formación ancla de la Academy. Qué mira un juez, cómo se construye una pose, ' +
      'los cuatro cuartos de giro, las poses obligatorias de tu categoría y todo lo que casi ' +
      'nadie ensaya: manos, cara, respiración y caminar. Termina con un plan de práctica de ' +
      'doce semanas para llegar a tarima.',
    level: 'INICIACION',
    price: 59,
    modulos: [
      {
        title: 'Antes de posar',
        summary: 'Qué mira un juez y por qué tu categoría cambia las reglas.',
        lessons: [
          { title: 'Qué puntúa un juez y qué no', durationMin: 6, free: true },
          { title: 'Anatomía de una pose: base, eje y línea', durationMin: 7 },
          { title: 'Tu categoría manda: bikini, wellness, figure', durationMin: 5 },
        ],
      },
      {
        title: 'Los cuartos de giro',
        summary: 'Los cuatro giros donde se gana o se pierde el primer corte.',
        lessons: [
          { title: 'Frente relajado: pies, caderas, manos, mirada', durationMin: 7 },
          { title: 'Perfil derecho: el ángulo que estiliza', durationMin: 6 },
          { title: 'Espalda: el cuarto que más se falla', durationMin: 7 },
          { title: 'Perfil izquierdo y el giro entre poses', durationMin: 5 },
        ],
      },
      {
        title: 'Poses obligatorias por categoría',
        summary: 'Las poses de tu categoría, adaptadas a tu cuerpo.',
        lessons: [
          { title: 'Bikini: la pose en S y sus variantes', durationMin: 8 },
          { title: 'Wellness: dónde cambia el énfasis', durationMin: 6 },
          { title: 'Figure y Fit Model: las poses cerradas', durationMin: 6 },
          { title: 'Adaptar la pose a tu punto débil', durationMin: 5 },
        ],
      },
      {
        title: 'Manos, cara y gesto',
        summary: 'Lo que casi nadie ensaya y todo el mundo mira.',
        lessons: [
          { title: 'Qué hacen las manos en cada pose', durationMin: 6 },
          { title: 'La cara: mirada, sonrisa y mandíbula', durationMin: 6 },
          { title: 'Respirar y sostener sin temblar', durationMin: 6 },
        ],
      },
      {
        title: 'Caminar y presentarse',
        summary: 'Entrar, caminar y colocarse en línea sin pensar en los pies.',
        lessons: [
          { title: 'La entrada: los tres primeros segundos', durationMin: 5 },
          { title: 'El caminar de tarima', durationMin: 6 },
          { title: 'Colocarse en línea y esperar', durationMin: 6 },
        ],
      },
      {
        title: 'Entrenar el posing en casa',
        summary: 'Autocorregirse en vídeo y un plan de doce semanas.',
        lessons: [
          { title: 'Cómo grabarte para corregirte', durationMin: 6 },
          { title: 'Rutina de práctica de 15 minutos', durationMin: 6 },
          { title: 'Calendario: de doce semanas a la tarima', durationMin: 5 },
        ],
      },
    ],
  },
];

async function sembrar(def) {
  const existente = await prisma.course.findUnique({
    where: { slug: def.slug },
    include: { _count: { select: { modules: true, enrollments: true } } },
  });

  if (existente && !RESET) {
    console.log(
      `· ${def.title}: ya existe (${existente._count.modules} módulos, ` +
      `${existente._count.enrollments} matrículas). No se toca.`
    );
    return { saltada: true };
  }

  if (existente && RESET) {
    if (existente._count.enrollments > 0) {
      console.log(
        `· ${def.title}: SALTADA. Hay ${existente._count.enrollments} alumna(s) matriculada(s) ` +
        `y rehacer el temario borraría su progreso.`
      );
      return { saltada: true };
    }
    // Lecciones y recursos caen por cascada al borrar los módulos.
    await prisma.courseModule.deleteMany({ where: { courseId: existente.id } });
  }

  const formacion = await prisma.course.upsert({
    where: { slug: def.slug },
    update: {
      title: def.title,
      subtitle: def.subtitle,
      description: def.description,
      level: def.level,
      price: def.price,
    },
    create: {
      slug: def.slug,
      title: def.title,
      subtitle: def.subtitle,
      description: def.description,
      level: def.level,
      price: def.price,
      published: false,
    },
  });

  let minutos = 0;
  let lecciones = 0;

  for (const [i, mod] of def.modulos.entries()) {
    const modulo = await prisma.courseModule.create({
      data: { courseId: formacion.id, title: mod.title, summary: mod.summary, order: i },
    });

    for (const [j, lec] of mod.lessons.entries()) {
      await prisma.lesson.create({
        data: {
          moduleId: modulo.id,
          title: lec.title,
          durationMin: lec.durationMin,
          free: lec.free === true,
          order: j,
          // content, videoProvider y videoId se rellenan desde el panel cuando el
          // vídeo esté grabado y subido a Bunny.
        },
      });
      minutos += lec.durationMin;
      lecciones++;
    }
  }

  // Mismo cacheo que hace la API al tocar lecciones.
  await prisma.course.update({ where: { id: formacion.id }, data: { durationMin: minutos } });

  console.log(
    `✓ ${def.title.padEnd(24)} ${String(def.modulos.length).padStart(2)} mód · ` +
    `${String(lecciones).padStart(2)} lec · ${String(minutos).padStart(3)} min · ${def.price} EUR`
  );

  return { modulos: def.modulos.length, lecciones, minutos };
}

async function main() {
  console.log('─'.repeat(72));
  console.log('Formación Academy — temario de las formaciones');
  console.log('─'.repeat(72) + '\n');

  const objetivo = SOLO ? CATALOGO.filter((c) => c.slug === SOLO) : CATALOGO;

  if (objetivo.length === 0) {
    throw new Error(
      `No hay ninguna formación con slug "${SOLO}". Disponibles: ` +
      CATALOGO.map((c) => c.slug).join(', ')
    );
  }

  let mod = 0, lec = 0, min = 0;

  for (const def of objetivo) {
    const r = await sembrar(def);
    if (!r.saltada) {
      mod += r.modulos;
      lec += r.lecciones;
      min += r.minutos;
    }
  }

  console.log('\n' + '─'.repeat(72));
  console.log(`Sembrado: ${mod} módulos · ${lec} lecciones · ${min} min (${Math.floor(min / 60)}h ${min % 60}min)`);
  console.log('Todas en BORRADOR: no son visibles hasta publicarlas a mano.');
  console.log('Siguiente paso: /admin/formaciones para cargar vídeos y textos.');
}

main()
  .catch((e) => {
    console.error('\n✗ ABORTADO:', e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
