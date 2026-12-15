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
const fs = require("fs");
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
  <img src="https://www.posingtheheels.com/logo-correo.png" alt="Posing · The Heels"
       width="88" height="120" style="display:block;width:88px;height:120px;border:0;margin:0 0 26px;" />
  ${cuerpo}
  <p style="margin-top:28px;">Alejandra</p>
  <hr style="border:none;border-top:1px solid #eee;margin:28px 0 14px;" />
  <p style="font-size:11px;color:#999;margin:0;">
    Te escribo porque estás en The Heels. Si no quieres más correos como éste,
    respóndeme y te saco de la lista.
  </p>
</div>`;
}

/** Un botón. Es lo único que tiene que pulsar. */
const boton = (texto, url) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;">
    <tr><td style="background:#B8436F;border-radius:999px;">
      <a href="${url}" style="display:inline-block;color:#ffffff;text-decoration:none;
         padding:15px 32px;font-size:14px;font-weight:600;letter-spacing:.08em;
         text-transform:uppercase;">${texto}</a>
    </td></tr>
  </table>`;

/**
 * Tres cifras en fila.
 *
 * En tabla y no en flex: Outlook no entiende flex, y es justo el cliente donde
 * un descuadre se ve mas.
 */
const cifras = (filas) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;">
    <tr>
      ${filas
        .map(
          (f) => `<td align="center" valign="top" style="background:#FFF5F7;border-radius:12px;padding:18px 8px;">
        <div style="font-family:Georgia,serif;font-size:32px;line-height:1;color:#B8436F;">${f.n}</div>
        <div style="font-size:12px;line-height:1.4;color:#6B6B6B;margin-top:7px;">${f.t}</div>
      </td>`
        )
        .join('<td width="10" style="width:10px;"></td>')}
    </tr>
  </table>`;

/** Lo que incluye: una linea por cosa, con su marca. Se escanea sin leer. */
const puntos = (lineas) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 26px;">
    ${lineas
      .map(
        (p) => `<tr>
      <td width="24" valign="top" style="width:24px;color:#F0A5C0;font-size:15px;line-height:1.55;padding:5px 0;">✦</td>
      <td style="font-size:15px;line-height:1.55;color:#4A4A4A;padding:5px 0;">${p}</td>
    </tr>`
      )
      .join("")}
  </table>`;

/** Una caja para lo que no se puede pasar por alto: fechas, precio, plazas. */
const caja = (rotulo, texto) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;">
    <tr><td style="background:#FFF5F7;border-left:3px solid #F0A5C0;border-radius:4px;padding:18px 20px;">
      <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#B8436F;">${rotulo}</div>
      <div style="font-size:15px;line-height:1.55;color:#4A4A4A;margin-top:7px;">${texto}</div>
    </td></tr>
  </table>`;

/** El rotulillo que separa secciones. */
const rotulo = (texto) =>
  `<p style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#999;margin:30px 0 0;">${texto}</p>`;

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

      <p style="font-size:18px;line-height:1.45;color:#2D2D2D;">Llevo meses
      montando <strong>Camino a la Tarima</strong> y todavía no lo he anunciado.
      Doce semanas para llegar a tu competición con el posing resuelto.</p>

      ${cifras([
        { n: "12", t: "semanas seguidas" },
        { n: "16,5", t: "horas en directo" },
        { n: "8", t: "plazas por grupo" },
      ])}

      ${rotulo("Qué hay dentro")}
      ${puntos([
        "Una sesión en directo conmigo cada viernes, de 75 minutos. Todas quedan grabadas.",
        "Una individual de 30 minutos al mes, sólo tuya.",
        "Tu ensayo grabado y devuelto corregido cada semana.",
        "Tu rutina individual, diseñada contigo.",
        "Simulacro de juzgamiento en la semana 9, con la hoja del juez.",
      ])}

      ${caja(
        "El primer grupo",
        "Del viernes 29 de enero al 16 de abril. Ocho atletas, ni una más: con nueve ya no puedo corregir a cada una por su nombre. 249 € de una vez, o 89 € al mes."
      )}

      <p>Lo he puesto todo en un dossier de seis páginas. Te lo mando al correo
      y lo lees con calma.</p>

      ${boton("Quiero el dossier", DOSSIER)}

      <p style="font-size:13px;color:#6B6B6B;">¿Ya lo tienes claro? La ficha son
      diez minutos y luego hablamos quince:
      <a href="${FICHA}" style="color:#B8436F;">rellenarla aquí</a>.</p>`,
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

      <p style="font-size:18px;line-height:1.45;color:#2D2D2D;">Te mandé el
      dossier de Camino a la Tarima hace unos días y quería preguntarte una cosa,
      sin venderte nada: <strong>¿lo pudiste leer?</strong></p>

      <p>Si algo no te quedó claro —el tiempo que hay que echarle, si encaja con
      tu preparador, si tiene sentido en tu caso— respóndeme a este correo. Lo
      leo yo y te contesto yo.</p>

      ${boton("Volver a abrir el dossier", DOSSIER)}

      ${caja(
        "Por si te lo estabas preguntando",
        "No hace falta tener fecha de competición. Si todavía no la tienes, o si no has competido nunca, esto te sirve igual: sostener una pose, andar en tacones y mirar a un juez no caduca."
      )}

      ${rotulo("Si te encaja, el siguiente paso")}
      ${puntos([
        "Rellenas la ficha: diez minutos y un vídeo de tu posing de ahora.",
        "Hablamos quince minutos y te digo tres cosas concretas que veo.",
        "Si no te encaja, te lo digo yo misma.",
      ])}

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

      <p style="font-size:18px;line-height:1.45;color:#2D2D2D;">Tengo tu ficha y
      he visto tu vídeo. Vamos con la llamada de quince minutos.</p>

      ${rotulo("Qué pasa en esa llamada")}
      ${puntos([
        "Te digo tres cosas concretas que veo en tu posing ahora mismo.",
        "Te sitúo en el grupo que te toca por nivel.",
        "Te cuento cómo irían tus doce semanas.",
        "Y si veo que el programa no es lo que necesitas, te lo digo y te oriento igual.",
      ])}

      <p><strong>Respóndeme con dos o tres franjas</strong> en las que te venga
      bien esta semana o la siguiente, y lo cerramos.</p>

      ${caja(
        "Para que lo tengas en cuenta",
        "Las plazas se reservan por orden de pago, no de solicitud, y son ocho por grupo. No es una frase de venta: es cómo funciona."
      )}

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

  if (!args.a && !args.enviar && !args.guardar) {
    destinatarias.slice(0, 60).forEach((d) => console.log("  " + d.email + "  " + (d.nombre || "")));
    console.log("");
    console.log("No he mandado nada. Añade --a <correo> para una prueba, o --enviar para hacerlo de verdad.");
    await prisma.$disconnect();
    return;
  }

  // --guardar <ruta>: vuelca el HTML a un fichero y no manda nada. Sirve para
  // verlo en el navegador antes de que lo vea nadie mas.
  if (args.guardar) {
    fs.writeFileSync(String(args.guardar), plantilla(lista.cuerpo("Alejandra")));
    console.log("HTML guardado en " + args.guardar);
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
