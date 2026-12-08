require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const OpenAI = require('openai');

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function main() {
  console.log('👠 Iniciando generación de artículos mensuales para el próximo mes (Junio 2026)...');

  const now = new Date();
  // Determinamos el mes objetivo (Junio 2026 si estamos en Mayo 2026)
  const targetYear = now.getFullYear();
  const targetMonth = now.getMonth() + 1; // getMonth() es 0-11, sumamos 1 para obtener el próximo mes
  
  // Creamos la fecha base para el primer día de Junio 2026
  const targetDate = new Date(targetYear, targetMonth, 1);
  const monthName = targetDate.toLocaleDateString('es-ES', { month: 'long' });
  console.log(`📅 Mes objetivo: ${monthName} de ${targetDate.getFullYear()}`);

  // Encontrar todos los Lunes (1) y Jueves (4) de Junio 2026
  const scheduledDates = [];
  let d = new Date(targetDate);
  while (d.getMonth() === targetMonth) {
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 1 || dayOfWeek === 4) {
      const dateToSchedule = new Date(d);
      dateToSchedule.setHours(10, 0, 0, 0); // Programados por defecto a las 10:00 AM
      scheduledDates.push(dateToSchedule);
    }
    d.setDate(d.getDate() + 1);
  }

  // Limitamos a los primeros 8
  const datesToGenerate = scheduledDates.slice(0, 8);
  console.log(`📍 Fechas programadas encontradas (${datesToGenerate.length}):`);
  datesToGenerate.forEach(date => console.log(`  - ${date.toISOString()} (${date.toLocaleDateString('es-ES', { weekday: 'long' })})`));

  if (datesToGenerate.length === 0) {
    console.error('❌ No se encontraron fechas válidas de Lunes o Jueves para el mes objetivo.');
    return;
  }

  const categories = ["POSING", "NUTRICION", "ENTRENAMIENTO", "PSICOLOGIA", "REGLAMENTO", "MASTERCLASS", "PREPARACION", "MENTALIDAD"];
  
  const subTopics = [
    "un error muy poco común pero devastador en la línea de poses",
    "el secreto mejor guardado de las top Olympias sobre su micronutrición",
    "cómo romper el estancamiento a nivel avanzado en el desarrollo de glúteos",
    "la perspectiva estricta de los jueces centrales sobre la feminidad vs densidad",
    "el impacto invisible del estrés crónico en la retención de líquidos",
    "una técnica muy avanzada de control isométrico poco conocida",
    "errores típicos de las amateurs intentando imitar el look Pro",
    "desmitificando un dogma tóxico sobre la carga de hidratos",
    "ajustes milimétricos en el calzado y su impacto en la postura",
    "las claves científicas para maximizar la conexión mente-músculo",
    "la gestión emocional del hambre en las últimas semanas de prep",
    "el arte de las transiciones fluidas sin perder la tensión muscular",
    "análisis de la evolución del criterio Wellness en la última temporada",
    "suplementación específica para la salud hormonal en atletas",
    "cómo proyectar seguridad absoluta ante un panel de jueces intimidante"
  ];

  // Mezclar subTopics para evitar repeticiones
  const shuffledSubTopics = [...subTopics].sort(() => Math.random() - 0.5);

  // Obtener títulos existentes para evitar duplicados
  const existingPosts = await prisma.blogPost.findMany({
    select: { title: true },
    take: 20,
    orderBy: { createdAt: 'desc' }
  });
  const existingTitles = existingPosts.map(p => p.title).join(", ");
  console.log(`🔍 Títulos existentes cargados para control de duplicados.`);

  const generatedPosts = [];

  for (let i = 0; i < datesToGenerate.length; i++) {
    const date = datesToGenerate[i];
    const category = categories[i % categories.length];
    const angle = shuffledSubTopics[i % shuffledSubTopics.length];

    console.log(`✍️ Generando artículo ${i + 1}/8 [Categoría: ${category} | Tema: ${angle}] para la fecha ${date.toLocaleDateString('es-ES')}...`);

    const prompt = `Eres la redactora jefa de "The Heels Academy", una academia de posing y preparación de élite para atletas Bikini y Wellness de la NPC e IFBB Pro League. 
    Escribe un artículo técnico de blog PROFESIONAL y con autoridad. NO repitas introducciones genéricas. Sé creativa y sumamente específica.
    
    IMPORTANTE: NO repitas temas ni títulos que ya hemos publicado recientemente: ${existingTitles}.
    
    REQUISITOS CRÍTICOS:
    - TEMA: ${category} en el contexto del culturismo femenino de competición.
    - ÁNGULO ESPECÍFICO: El artículo debe girar en torno a ${angle}.
    - EXTENSIÓN: Mínimo 800 palabras. Debe ser profundo y detallado.
    - FORMATO: Usa Markdown (## para secciones, ### para subsecciones, > para citas, **negritas** para conceptos clave, listas con puntos).
    - ESTRUCTURA: 
       1. Introducción extremadamente directa y técnica (evita frases como "en el culturismo femenino los detalles no son complementos").
       2. 3-4 secciones técnicas muy avanzadas.
       3. Una sección de "Debate" o "Pregunta para la alumna".
       4. Conclusión motivadora.
    - IDIOMA: Español de España (Castellano), tono elegante, empoderador y técnico.
    
    DEVUELVE UN JSON con esta estructura (SIN MARCADORES DE CÓDIGO MD, solo el JSON puro):
    {
      "title": "Título impactante",
      "excerpt": "Resumen técnico de 2 frases",
      "content": "Contenido completo en markdown...",
      "category": "${category}"
    }`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        temperature: 0.9,
        presence_penalty: 0.5,
        messages: [
          { role: "system", content: "Expert Bodybuilding Journalist. Nunca repitas la misma frase introductoria en múltiples artículos. Usa ángulos literarios distintos en cada respuesta." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      
      let slug = result.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const existing = await prisma.blogPost.findUnique({ where: { slug } });
      if (existing) {
        slug = `${slug}-${Date.now()}`;
      }

      const post = await prisma.blogPost.create({
        data: {
          title: result.title,
          slug,
          excerpt: result.excerpt,
          content: result.content,
          category: result.category,
          published: false, // Guardados como BORRADOR (el usuario los aprobará)
          scheduledAt: date
        }
      });

      console.log(`✅ ¡Artículo creado con éxito!: "${post.title}" | Programado para: ${post.scheduledAt.toLocaleDateString('es-ES')}`);
      generatedPosts.push(post.title);

    } catch (error) {
      console.error(`❌ Error al generar el artículo para la fecha ${date.toISOString()}:`, error);
    }
  }

  console.log(`\n🎉 PROCESO COMPLETADO: Se han generado ${generatedPosts.length} artículos para el mes de ${monthName} de ${targetYear}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
