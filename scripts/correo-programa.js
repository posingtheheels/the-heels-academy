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
/**
 * Adónde van las respuestas. posingtheheels.com no tiene MX: sin esto, quien
 * pulsa «Responder» le escribe a soporte@ y el correo rebota. Es el mismo que
 * CONTACTO.email en src/lib/contacto.ts.
 */
const RESPONDER_A = "posingtheheels@gmail.com";
const SITIO = (process.env.SITIO_URL || "https://www.posingtheheels.com").replace(/\/$/, "");
const DOSSIER = SITIO + "/programa";
const FICHA = SITIO + "/solicitud";
const CARTA = SITIO + "/regalo/carta-reyes.pdf";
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
/** sinLogo: para el correo que lleva la marca dentro de su propia cabecera. */
function plantilla(cuerpo, aviso, sinLogo) {
  return `
<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#4A4A4A;line-height:1.6;">
  ${aviso || ""}
  <!-- El logo de verdad. Va con alt porque muchos clientes no cargan imagenes
       hasta que el lector lo pide: si no sale, se lee igual quien escribe. -->
  ${sinLogo ? "" : `<img src="https://www.posingtheheels.com/logo-correo.png" alt="Posing · The Heels"
       width="88" height="120" style="display:block;width:88px;height:120px;border:0;margin:0 0 26px;" />`}
  ${cuerpo}
  <p style="margin-top:28px;">Alejandra</p>
  <hr style="border:none;border-top:1px solid #eee;margin:28px 0 14px;" />
  <p style="font-size:11px;color:#999;margin:0;">
    Te escribo porque estás en The Heels. Si no quieres más correos como éste,
    escríbeme a posingtheheels@gmail.com y te saco de la lista.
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

  // ── 1 bis. El recordatorio del de alumnas, dos días después ──
  // Fuera quien ya pidió el dossier (le ha llegado el suyo) y quien ya ha
  // mandado la ficha: a ellas preguntarles si lo vieron no tiene sentido.
  // Cierra adelantando la carta de Reyes, que sale al día siguiente.
  seguimiento: {
    que: "Alumnas con cuenta que no han pedido el dossier ni mandado la ficha",
    asunto: "¿Pudiste ver el programa?",
    async destinatarias(prisma) {
      const [usuarias, leads, fichas] = await Promise.all([
        prisma.user.findMany({
          where: { role: { not: "ADMIN" } },
          select: { name: true, email: true },
        }),
        prisma.lead.findMany({ where: { edition: LISTA_DOSSIER }, select: { email: true } }),
        prisma.application.findMany({ select: { email: true } }),
      ]);
      const norm = (e) => String(e || "").trim().toLowerCase();
      const fuera = new Set([...leads, ...fichas].map((f) => norm(f.email)));
      return usuarias
        .filter((u) => !fuera.has(norm(u.email)))
        .map((f) => ({ nombre: f.name, email: f.email }));
    },
    cuerpo: (nombre) => `
      <p>Hola ${nombre || "de nuevo"},</p>

      <p style="font-size:18px;line-height:1.45;color:#2D2D2D;">El martes te
      conté lo de <strong>Camino a la Tarima</strong>. ¿Pudiste ver el
      programa?</p>

      <p>Si te quedó alguna duda —si te da tiempo, si encaja con tu preparación,
      si es para ti aunque todavía no tengas fecha— escríbeme a
      <a href="mailto:${RESPONDER_A}" style="color:#B8436F;">${RESPONDER_A}</a>.
      Lo leo yo y te contesto yo.</p>

      ${boton("Ver el dossier", DOSSIER)}

      ${caja(
        "Y una cosa más",
        "Tengo algo preparado para ti y para los Reyes Magos. Te lo mando muy pronto: ve pensando qué quieres pedir este año."
      )}`,
  },

  // ── 1 ter. La carta a los Reyes, a toda la base ──
  // Es lo que anunciaba el de seguimiento. Alumnas con cuenta más quien pidió
  // el dossier sin tenerla: todas son atletas, y a todas les sirve la carta.
  // El texto sale de docs/carta-reyes.md; los mensajes para reenviarla, de su
  // sección 2.
  carta: {
    que: "Toda la base: alumnas con cuenta y quien pidió el dossier",
    asunto: "Para que no te regalen otro shaker",
    // El logo es un PNG con fondo crema: encima de la cabecera oscura se ve
    // como una caja suelta. La marca va dentro de la cabecera, en texto.
    sinLogo: true,
    async destinatarias(prisma) {
      const [usuarias, leads] = await Promise.all([
        prisma.user.findMany({
          where: { role: { not: "ADMIN" } },
          select: { name: true, email: true },
        }),
        prisma.lead.findMany({ where: { edition: LISTA_DOSSIER }, select: { name: true, email: true } }),
      ]);
      const norm = (e) => String(e || "").trim().toLowerCase();
      const vistas = new Set();
      return [...usuarias, ...leads]
        // Fuera las cuentas de prueba sin dominio de verdad (hhh@kk).
        .filter((f) => /@[^@\s]+\.[a-z]{2,}$/i.test(norm(f.email)))
        .filter((f) => !vistas.has(norm(f.email)) && vistas.add(norm(f.email)))
        .map((f) => ({ nombre: f.name, email: f.email }));
    },
    // Más trabajado que los otros: es el correo de campaña, y tiene que
    // parecerse al carrusel de la carta. Sin imágenes (no hay ninguna
    // publicada que sirva), todo en tablas para que aguante Gmail y Outlook.
    cuerpo: (nombre) => `
      <!-- Cabecera: el titular del carrusel -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
        <tr><td align="center" style="background:#1A1A1A;border-radius:18px;padding:38px 26px 36px;">
          <div style="font-size:10px;letter-spacing:.42em;text-transform:uppercase;color:rgba(255,255,255,.5);">Posing</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:.16em;color:#ffffff;margin-top:4px;">THE HEELS</div>
          <div style="width:40px;border-top:1px solid rgba(248,200,220,.45);margin:22px auto;font-size:0;line-height:0;">&nbsp;</div>
          <div style="font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#F8C8DC;">Carta a los Reyes Magos</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.15;color:#ffffff;margin-top:16px;">
            No digas <em style="color:#F8C8DC;">«nada»</em>.</div>
          <div style="font-size:15px;line-height:1.5;color:rgba(255,255,255,.72);margin-top:12px;">
            Te he escrito la carta. Solo tienes que reenviarla.</div>
        </td></tr>
      </table>

      <p>Hola ${nombre || "de nuevo"},</p>

      <p>Te dije que tenía algo preparado para los Reyes Magos. Aquí está.</p>

      <p>Diciembre tiene un problema. La gente que te quiere, quiere regalarte
      algo de lo tuyo. No sabe qué. Y acaba pasando esto:</p>

      <!-- Lo que te regalan / lo que querías -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 26px;">
        <tr><td style="background:#FFF5F7;border-radius:14px;padding:22px 24px;">
          <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#999;">Lo que te regalan si dices «nada»</div>
          <div style="font-size:16px;line-height:1.5;color:#999;margin-top:10px;">
            ✕&nbsp;&nbsp;El cuarto shaker<br/>
            ✕&nbsp;&nbsp;Unas mallas que no son tu talla<br/>
            ✕&nbsp;&nbsp;Un neceser con cosas que no usas</div>
          <div style="border-top:1px solid #FFD6E0;margin:18px 0 16px;font-size:0;line-height:0;">&nbsp;</div>
          <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#B8436F;">Lo que querías</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:21px;line-height:1.35;color:#2D2D2D;margin-top:8px;">
            <span style="color:#F0A5C0;">✦</span>&nbsp; Que alguien te pague el posing.</div>
        </td></tr>
      </table>

      <p style="font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.35;color:#2D2D2D;text-align:center;margin:30px 0 4px;">
        Así que la carta<br/>te la he escrito <em style="color:#B8436F;">yo</em>.</p>

      <!-- El botón, centrado y en una línea -->
      <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 26px;">
        <tr><td align="center" style="background:#B8436F;border-radius:999px;">
          <a href="${CARTA}" style="display:inline-block;color:#ffffff;text-decoration:none;
             padding:16px 34px;font-size:14px;font-weight:600;letter-spacing:.1em;
             text-transform:uppercase;white-space:nowrap;">Descargar mi carta</a>
        </td></tr>
      </table>

      <p>Está hecha para que la reenvíes tal cual a tu pareja, a tu madre o a
      quien te pregunte estos días qué quieres. Explica qué es el posing a
      alguien que no tiene ni idea, y lleva tres opciones con precio para que
      elija: <strong>una clase, un bono de cinco o el programa de doce
      semanas</strong>.</p>

      <p>No tienes que pedir nada ni dar explicaciones. Solo reenviarla.</p>

      <!-- Las tres frases, como mensajes de chat -->
      <p style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#999;margin:34px 0 4px;">Y si no sabes con qué frase mandarla</p>
      ${[
        ["Para tu pareja", "Oye, que me preguntaste qué quería por Reyes y te dije que nada. Mentira. Te lo he puesto aquí, que explicártelo por teléfono es un lío 😅"],
        ["Para tu madre o tu padre", "Mamá, esto es lo que hago y esto es lo que quiero por Reyes. Lo he puesto por escrito porque sé que te vas a quedar con la copla mejor leyéndolo que escuchándome a mí."],
        ["Para el grupo de amigas", "Para quien ande buscando qué regalarme: está aquí, y hay opción de ir a medias 🎁"],
      ]
        .map(
          ([a, t]) => `
      <div style="font-size:12px;color:#B8436F;font-weight:600;margin:20px 0 6px;">${a}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td width="12%" style="width:12%;"></td>
          <td style="background:#FFECF0;border-radius:18px 18px 4px 18px;padding:14px 18px;font-size:15px;line-height:1.5;color:#2D2D2D;">${t}</td>
        </tr>
      </table>`
        )
        .join("")}`,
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
      dossier de Camino a la Tarima hace unos días y quería preguntarte una cosa:
      <strong>¿lo pudiste leer?</strong></p>

      <p>Si algo no te quedó claro —el tiempo que hay que echarle, si encaja con
      tu preparador, si tiene sentido en tu caso— escríbeme a
      <a href="mailto:posingtheheels@gmail.com" style="color:#B8436F;">posingtheheels@gmail.com</a>. Lo leo yo y te contesto yo.</p>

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

      <p><strong>Escríbeme a <a href="mailto:posingtheheels@gmail.com" style="color:#B8436F;">posingtheheels@gmail.com</a> con dos o tres franjas</strong>
      en las que te venga bien esta semana o la siguiente, y lo cerramos.</p>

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
    fs.writeFileSync(String(args.guardar), plantilla(lista.cuerpo("Alejandra"), "", lista.sinLogo));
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
      replyTo: RESPONDER_A,
      to: String(args.a),
      subject: lista.asunto,
      html: plantilla(lista.cuerpo("Alejandra"), aviso, lista.sinLogo),
    });
    console.log(r.error ? "ERROR: " + r.error.message : "Prueba enviada a " + args.a);
    await prisma.$disconnect();
    return;
  }

  // El envío de verdad, uno a uno y con pausa: son listas pequeñas y así cada
  // correo lleva su nombre y un fallo no se lleva por delante a las demás.
  // --programar <fecha ISO>: Resend lo guarda y lo manda él a esa hora, con
  // el ordenador apagado. Los ids van a scratch/ (fuera del repo) por si hay
  // que cancelarlos con resend.emails.cancel(id).
  const programado = typeof args.programar === "string" ? new Date(args.programar) : null;
  if (args.programar && (!programado || isNaN(programado))) {
    console.log("--programar necesita una fecha con zona, p. ej. 2026-12-18T10:00:00+01:00");
    await prisma.$disconnect();
    return;
  }
  const ids = [];
  let bien = 0;
  const fallos = [];
  for (const d of destinatarias) {
    try {
      const r = await resend.emails.send({
        from: REMITENTE,
      replyTo: RESPONDER_A,
        to: d.email,
        subject: lista.asunto,
        html: plantilla(lista.cuerpo(primerNombre(d.nombre)), "", lista.sinLogo),
        ...(programado ? { scheduledAt: programado.toISOString() } : {}),
      });
      if (r.error) throw new Error(r.error.message);
      ids.push(r.data.id);
      bien++;
      process.stdout.write(".");
    } catch (e) {
      fallos.push(d.email + ": " + e.message);
      process.stdout.write("x");
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log("");
  if (programado) {
    fs.mkdirSync("scratch", { recursive: true });
    const ruta = "scratch/programado-" + args.lista + ".json";
    fs.writeFileSync(ruta, JSON.stringify({ lista: args.lista, para: programado.toISOString(), ids }, null, 2));
    console.log(bien + " programados para " + programado.toLocaleString("es-ES", { timeZone: "Europe/Madrid" }) +
      ", " + fallos.length + " con problemas. Ids en " + ruta);
  } else {
    console.log(bien + " enviados, " + fallos.length + " con problemas");
  }
  fallos.forEach((f) => console.log("  " + f));
  await prisma.$disconnect();
})();
