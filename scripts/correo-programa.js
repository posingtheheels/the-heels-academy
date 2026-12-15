/**
 * Manda el correo de presentación de Camino a la Tarima a una de las tres
 * listas, o a una sola dirección para probarlo.
 *
 *   node scripts/correo-programa.js --lista app                 (quién lo recibiría)
 *   node scripts/correo-programa.js --lista app --a tu@correo   (una prueba)
 *   node scripts/correo-programa.js --lista app --enviar        (va de verdad)
 *
 * Existe porque en el panel no hay nada para escribir a una lista: las rutas de
 * admin son de alumnas, cursos, encuestas y la masterclass. Sin esto, mandar
 * un correo a sesenta personas es copiar y pegar sesenta veces.
 *
 * NO envía nada si no se le dice. Sin `--a` ni `--enviar` sólo enseña a quién
 * iría y cuántas son, que es lo que uno quiere mirar antes de disparar.
 */

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { Resend } = require("resend");

const REMITENTE = "Alejandra · The Heels <soporte@posingtheheels.com>";
const SITIO = (process.env.SITIO_URL || "https://www.posingtheheels.com").replace(/\/$/, "");
const DOSSIER = SITIO + "/programa";
const FICHA = SITIO + "/solicitud";
const LISTA_DOSSIER = "dossier-camino-a-la-tarima";

/** --clave valor, y también --clave=valor. */
function argumentos() {
  const out = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith("--")) continue;
    const [clave, pegado] = a[i].slice(2).split("=");
    const siguiente = a[i + 1];
    if (pegado !== undefined) out[clave] = pegado;
    else if (siguiente && !siguiente.startsWith("--")) out[clave] = a[++i];
    else out[clave] = true;
  }
  return out;
}

const escapar = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** El primer nombre, que es con el que se saluda. */
const primerNombre = (n) => escapar(String(n || "").trim().split(/\s+/)[0] || "");

/** Marco común: cabecera de marca, cuerpo y pie con la baja. */
function plantilla(cuerpo, aviso) {
  return `
<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#4A4A4A;line-height:1.6;">
  ${aviso || ""}
  <!-- El logo de verdad. Va con alt porque muchos clientes no cargan imagenes
       hasta que el lector lo pide: si no sale, se lee igual quien escribe. -->
  <img src="https://www.posingtheheels.com/icons/icon-512x512.png" alt="Posing · The Heels"
       width="104" height="104" style="display:block;width:104px;height:104px;border:0;margin:0 0 24px;" />
  ${cuerpo}
  <p style="margin-top:28px;">Alejandra</p>
  <hr style="border:none;border-top:1px solid #eee;margin:28px 0 14px;" />
  <p style="font-size:11px;color:#999;margin:0;">
    Te escribo porque estás en The Heels. Si no quieres más correos como éste,
    respóndeme y te saco de la lista.
  </p>
</div>`;
}

/** Un botón, que es lo único que tiene que pulsar. */
const boton = (texto, url) => `
  <p style="margin:28px 0;">
    <a href="${url}" style="display:inline-block;background:#F8C8DC;color:#2D2D2D;text-decoration:none;
       padding:14px 28px;border-radius:999px;font-weight:600;font-size:14px;
       letter-spacing:.08em;text-transform:uppercase;">${texto}</a>
  </p>`;

/**
 * Las tres listas.
 *
 * Cada una sabe a quién escribe y qué le dice, porque el punto de partida de
 * las tres es distinto: una no sabe que el programa existe, otra ya se ha
 * leído seis páginas sobre él, y la tercera ya ha mandado su vídeo.
 */
const LISTAS = {
  // ── 1. Quien tiene cuenta en la academia ──
  app: {
    que: "Alumnas con cuenta en la app",
    asunto: "Llevo meses montando esto y todavía no te lo he contado",
    async destinatarias(prisma) {
      const filas = await prisma.user.findMany({
        // email es obligatorio en el modelo: no hace falta filtrarlo.
        where: { role: { not: "ADMIN" } },
        select: { name: true, email: true },
      });
      return filas.map((f) => ({ nombre: f.name, email: f.email }));
    },
    cuerpo: (nombre) => `
      <p>Hola ${nombre || "de nuevo"},</p>

      <p>Te escribo para contarte algo que llevo meses montando y que no he
      anunciado todavía: <strong>Camino a la Tarima</strong>, un programa de doce
      semanas para llegar a tu competición con el posing resuelto.</p>

      <p>No son clases sueltas. Son doce semanas seguidas, de principio a fin de
      tu preparación:</p>

      <ul style="padding-left:18px;margin:16px 0;">
        <li>Una sesión en directo conmigo cada viernes, de 75 minutos. Todas
            quedan grabadas, por si un viernes no puedes.</li>
        <li>Una sesión individual de 30 minutos al mes, sólo tuya.</li>
        <li>Tu ensayo grabado y devuelto corregido cada semana.</li>
        <li>Tu rutina individual, diseñada contigo.</li>
        <li>En la semana 9, un simulacro de juzgamiento puntuado con la misma
            hoja de nueve apartados con la que te puntúa un juez.</li>
      </ul>

      <p><strong>Ocho atletas por grupo. Ni una más</strong>, porque con nueve ya
      no puedo corregir a cada una por su nombre. El primer grupo empieza el
      viernes 29 de enero y termina el 16 de abril.</p>

      <p>Lo he puesto todo en un dossier de seis páginas: las doce semanas fase
      por fase, qué incluye, qué no es, cuánto cuesta y las preguntas que más me
      hacéis. Te lo mando al correo.</p>

      ${boton("Quiero el dossier", DOSSIER)}

      <p>Y si ya lo tienes claro y prefieres saltártelo, la ficha son diez
      minutos y luego hablamos quince: <a href="${FICHA}" style="color:#B8436F;">${FICHA}</a></p>

      <p>Cualquier duda, respóndeme a este correo. Lo leo yo.</p>`,
  },

  // ── 2. Quien pidió el dossier y no ha hecho nada más ──
  dossier: {
    que: "Quienes pidieron el dossier",
    asunto: "¿Pudiste leer el dossier?",
    async destinatarias(prisma) {
      const filas = await prisma.lead.findMany({
        where: { edition: LISTA_DOSSIER },
        select: { name: true, email: true },
        orderBy: { createdAt: "asc" },
      });
      return filas.map((f) => ({ nombre: f.name, email: f.email }));
    },
    cuerpo: (nombre) => `
      <p>Hola ${nombre || ""},</p>

      <p>Hace unos días me pediste el dossier de Camino a la Tarima y quería
      preguntarte una cosa, sin venderte nada: <strong>¿lo pudiste leer?</strong></p>

      <p>Si algo no quedó claro —cuánto tiempo hay que echarle, si te encaja con
      tu preparador, si tiene sentido en tu caso— dímelo respondiendo a este
      correo. Lo leo yo y te contesto yo.</p>

      <p>Y si no te acuerdas de dónde lo guardaste, aquí lo tienes otra vez:</p>

      ${boton("Volver a abrir el dossier", DOSSIER)}

      <p>Una cosa que me preguntáis mucho: <strong>no hace falta tener fecha de
      competición</strong>. Si todavía no la tienes, o si no has competido nunca,
      esto te sirve igual. Sostener una pose, andar en tacones y mirar a un juez
      no caduca: se aprende una vez y lo tienes para cuando te toque.</p>

      <p>Si después de leerlo te encaja, el siguiente paso es la ficha. Son diez
      minutos, me mandas un vídeo de tu posing de ahora y luego hablamos quince.
      No compromete a nada, y si veo que no te encaja te lo digo yo misma.</p>

      ${boton("Rellenar la ficha", FICHA)}`,
  },

  // ── 3. Quien ya mandó la ficha ──
  ficha: {
    que: "Quienes rellenaron la ficha",
    asunto: "Tengo tu ficha — vamos a cuadrar la llamada",
    async destinatarias(prisma) {
      const filas = await prisma.application.findMany({
        where: { status: { in: ["NUEVA", "CONTACTADA"] } },
        select: { name: true, email: true },
        orderBy: { createdAt: "asc" },
      });
      return filas.map((f) => ({ nombre: f.name, email: f.email }));
    },
    cuerpo: (nombre) => `
      <p>Hola ${nombre || ""},</p>

      <p>Tengo tu ficha y he visto tu vídeo. Vamos con el siguiente paso, que es
      la llamada de quince minutos.</p>

      <p>En esa llamada hago tres cosas: te digo <strong>tres cosas concretas</strong>
      que veo en tu posing ahora mismo, te sitúo en el grupo que te corresponde
      por nivel, y te cuento cómo irían tus doce semanas. Y si veo que el
      programa no es lo que necesitas, te lo digo y te oriento igual.</p>

      <p>Respóndeme a este correo con <strong>dos o tres franjas</strong> en las
      que te venga bien esta semana o la siguiente, y lo cerramos.</p>

      <p>Te recuerdo una cosa que ya viste en la ficha: las plazas se reservan
      por <strong>orden de pago, no de solicitud</strong>, y son ocho por grupo.
      No es una frase de venta: es cómo funciona.</p>

      <p>Nos vemos en la llamada.</p>`,
  },
};

(async () => {
  const args = argumentos();
  const lista = LISTAS[args.lista];

  if (!lista) {
    console.log("Uso:  node scripts/correo-programa.js --lista <nombre> [--a correo] [--enviar]");
    console.log("");
    console.log("Listas:");
    Object.entries(LISTAS).forEach(([k, v]) => console.log("  " + k.padEnd(10) + v.que));
    process.exit(args.lista ? 1 : 0);
  }

  const prisma = new PrismaClient();
  const destinatarias = await prisma.$connect().then(() => lista.destinatarias(prisma));

  console.log("Lista:   " + lista.que);
  console.log("Asunto:  " + lista.asunto);
  console.log("Serían:  " + destinatarias.length + " destinatarias");
  console.log("");

  if (!args.a && !args.enviar) {
    destinatarias.slice(0, 60).forEach((d) => console.log("  " + d.email + "  " + (d.nombre || "")));
    console.log("");
    console.log("No he mandado nada. Añade --a <correo> para una prueba, o --enviar para hacerlo de verdad.");
    await prisma.$disconnect();
    return;
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("Falta RESEND_API_KEY.");
    process.exit(1);
  }
  const resend = new Resend(process.env.RESEND_API_KEY);

  // Una prueba: el mismo correo, con un aviso arriba para no confundirlo.
  if (args.a) {
    const aviso = `<p style="background:#FFF5F7;border:1px solid #FFD6E0;border-radius:8px;
      padding:10px 14px;font-size:12px;color:#B8436F;margin:0 0 22px;">
      Prueba. Este correo iría a: <strong>${escapar(lista.que)}</strong> (${destinatarias.length} personas).</p>`;

    const r = await resend.emails.send({
      from: REMITENTE,
      to: String(args.a),
      subject: lista.asunto,
      html: plantilla(lista.cuerpo("Alejandra"), aviso),
    });
    console.log(r.error ? "ERROR: " + r.error.message : "Prueba enviada a " + args.a);
    await prisma.$disconnect();
    return;
  }

  // El envío de verdad, uno a uno y con pausa: son listas pequeñas y así cada
  // correo lleva su nombre y un fallo no se lleva por delante a las demás.
  let bien = 0;
  const fallos = [];
  for (const d of destinatarias) {
    try {
      const r = await resend.emails.send({
        from: REMITENTE,
        to: d.email,
        subject: lista.asunto,
        html: plantilla(lista.cuerpo(primerNombre(d.nombre))),
      });
      if (r.error) throw new Error(r.error.message);
      bien++;
      process.stdout.write(".");
    } catch (e) {
      fallos.push(d.email + ": " + e.message);
      process.stdout.write("x");
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log("");
  console.log(bien + " enviados, " + fallos.length + " con problemas");
  fallos.forEach((f) => console.log("  " + f));
  await prisma.$disconnect();
})();
