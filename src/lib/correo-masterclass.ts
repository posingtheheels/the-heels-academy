import { MASTERCLASS } from "./masterclass";
import { escaparHtml } from "./html-escape";

/**
 * El correo que recibe quien se apunta a la masterclass.
 *
 * Con el estilo de los de Reyes (listas «carta» y «reyes» de
 * scripts/correo-programa.js): cabecera negra con la marca en texto, porque el
 * logo tiene fondo crema y encima se vería como una caja. Todo en tablas y
 * estilos en línea, que es lo único que entienden Gmail y Outlook.
 */

const CONTACTO = "posingtheheels@gmail.com";
const GEORGIA = "Georgia,'Times New Roman',serif";

/** Lo que se reserva en el calendario: los 90 minutos y las preguntas. */
const MINUTOS = 110;

function enlaceCalendario() {
  const sello = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const empieza = new Date(MASTERCLASS.empiezaEn);
  const acaba = new Date(empieza.getTime() + MINUTOS * 60_000);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${MASTERCLASS.titulo} · Masterclass The Heels`,
    dates: `${sello(empieza)}/${sello(acaba)}`,
    details: "El enlace de la sala te llega ese mismo día por email.",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/** «alejandra sanchis» → «Alejandra». Muchas se apuntan sin mayúsculas. */
function primerNombre(nombre: string) {
  const n = nombre.trim().split(/\s+/)[0] || "";
  return escaparHtml(n.charAt(0).toLocaleUpperCase("es") + n.slice(1));
}

const PREPARATE = [
  ["Tus tacones", "Los de competición, o unos de altura parecida."],
  ["Ropa ajustada", "Que deje ver la línea del cuerpo."],
  ["Un hueco despejado", "De unos 2&nbsp;×&nbsp;1,5&nbsp;metros."],
  ["El móvil o el portátil", "A unos 2,5&nbsp;metros y a la altura del ombligo."],
];

export function correoConfirmacion(datos: { name: string; phone?: string | null }) {
  const [diaSemana, numero, , mes] = MASTERCLASS.fechaTexto.split(" ");
  const [minutos, ...resto] = MASTERCLASS.duracion.split(" ");
  const nombre = primerNombre(datos.name);

  const cifras = [
    [numero, `${diaSemana}<br/>de ${mes}`],
    [MASTERCLASS.hora, MASTERCLASS.zona],
    [minutos, resto.join(" ")],
  ]
    .map(
      ([n, t]) => `<td width="32%" align="center" valign="top" style="width:32%;background:#FFF5F7;border-radius:12px;padding:18px 6px;">
        <div style="font-family:Georgia,serif;font-size:30px;line-height:1;color:#B8436F;">${n}</div>
        <div style="font-size:12px;line-height:1.4;color:#6B6B6B;margin-top:7px;">${t}</div>
      </td>`
    )
    .join('<td width="10" style="width:10px;"></td>');

  const lista = PREPARATE.map(
    ([que, como]) => `
        <tr>
          <td width="28" valign="top" style="width:28px;padding-top:9px;font-size:18px;line-height:1.35;color:#F0A5C0;">✦</td>
          <td style="padding-top:8px;">
            <div style="font-family:${GEORGIA};font-size:20px;line-height:1.35;color:#2D2D2D;">${que}</div>
            <div style="font-size:15px;line-height:1.5;color:#6B6B6B;margin-top:2px;">${como}</div>
          </td>
        </tr>`
  ).join("");

  return `
<div style="display:none;max-height:0;overflow:hidden;">Guárdatelo en el calendario y mira qué tener a mano ese día.</div>
<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#4A4A4A;line-height:1.6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
    <tr><td align="center" style="background:#1A1A1A;border-radius:18px;padding:38px 26px 36px;">
      <div style="font-size:10px;letter-spacing:.42em;text-transform:uppercase;color:rgba(255,255,255,.5);">Posing</div>
      <div style="font-family:${GEORGIA};font-size:20px;letter-spacing:.16em;color:#ffffff;margin-top:4px;">THE HEELS</div>
      <div style="width:40px;border-top:1px solid rgba(248,200,220,.45);margin:22px auto;font-size:0;line-height:0;">&nbsp;</div>
      <div style="font-size:11px;letter-spacing:.24em;line-height:1.6;text-transform:uppercase;color:#F8C8DC;">Tu plaza está guardada</div>
      <div style="font-family:${GEORGIA};font-size:34px;line-height:1.15;color:#ffffff;margin-top:16px;">Estás <em style="color:#F8C8DC;">dentro</em>.</div>
      <div style="font-size:15px;line-height:1.5;color:rgba(255,255,255,.72);margin-top:12px;">${escaparHtml(MASTERCLASS.titulo)} · Online</div>
    </td></tr>
  </table>

  <p>Hola${nombre ? " " + nombre : ""},</p>
  <p>Ya tienes tu sitio. Nos vemos el <strong>${MASTERCLASS.fechaTexto} a las ${MASTERCLASS.hora}</strong>.</p>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;"><tr>
    ${cifras}
  </tr></table>

  <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 12px;">
    <tr><td align="center" style="background:#B8436F;border-radius:999px;">
      <a href="${escaparHtml(enlaceCalendario())}" style="display:inline-block;color:#ffffff;text-decoration:none;padding:16px 32px;font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;">Añadir al calendario</a>
    </td></tr>
  </table>
  <p style="font-size:13px;line-height:1.5;color:#6B6B6B;text-align:center;margin:0 0 26px;">El enlace de la sala te llega ese mismo día<br/>por email${datos.phone ? " y por WhatsApp" : ""}.</p>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 26px;">
    <tr><td style="background:#FFF5F7;border-radius:14px;padding:22px 24px;">
      <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#B8436F;">Ven preparada</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:4px;">${lista}
      </table>
    </td></tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;">
    <tr><td style="background:#FFF5F7;border-left:3px solid #F0A5C0;border-radius:4px;padding:18px 20px;">
      <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#B8436F;">¿Quieres que te corrija?</div>
      <div style="font-size:15px;line-height:1.55;color:#4A4A4A;margin-top:7px;">Voy a corregir a ${MASTERCLASS.plazasCamara} atletas en directo. Si quieres ser una de ellas, enciende la cámara al entrar.</div>
    </td></tr>
  </table>

  <p>Si no puedes a esa hora, tendrás el replay ${MASTERCLASS.replayTexto}.</p>

  <p style="margin-top:28px;">Alejandra</p>
  <hr style="border:none;border-top:1px solid #eee;margin:28px 0 14px;" />
  <p style="font-size:11px;color:#999;margin:0;">Recibes este correo porque te has apuntado a la masterclass de The Heels. Si no has sido tú, escríbeme a ${CONTACTO} y te saco de la lista.</p>
</div>`;
}
