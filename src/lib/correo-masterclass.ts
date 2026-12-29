import { MASTERCLASS } from "./masterclass";
import { escaparHtml } from "./html-escape";

/**
 * El correo que recibe quien se apunta a la masterclass.
 *
 * Va con tablas y estilos en línea porque Gmail y Outlook no entienden otra
 * cosa. Georgia y no Cormorant: los correos no cargan letras de la web, y es la
 * serif que tienen todos los móviles.
 */

const SITIO = "https://www.posingtheheels.com";
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
/** El fondo del logo: con otro color se le vería el recuadro. */
const CREMA = "#FFFEF8";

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

const rotulo = (texto: string) =>
  `<p style="margin:0;font-family:${SANS};font-size:11px;line-height:1.5;letter-spacing:.22em;text-transform:uppercase;color:#B8436F;">${texto}</p>`;

const PREPARATE = [
  ["Tus tacones", "Los de competición, o unos de altura parecida."],
  ["Ropa ajustada", "Que deje ver la línea del cuerpo."],
  ["Un hueco despejado", "De unos 2&nbsp;×&nbsp;1,5&nbsp;metros."],
  ["El móvil o el portátil", "A unos 2,5&nbsp;metros y a la altura del ombligo."],
];

export function correoConfirmacion(datos: { name: string; phone?: string | null }) {
  const [diaSemana, numero, , mes] = MASTERCLASS.fechaTexto.split(" ");
  const parrafo = `margin:0;font-family:${SANS};font-size:16px;line-height:1.65;color:#4A4A4A;`;

  const lista = PREPARATE.map(
    ([que, como], i) => `
      <tr>
        <td width="34" valign="top" style="width:34px;padding:14px 0;${i ? "border-top:1px solid #FBE6EC;" : ""}font-size:15px;line-height:1.5;color:#F0A5C0;">✦</td>
        <td style="padding:14px 0;${i ? "border-top:1px solid #FBE6EC;" : ""}">
          <p style="margin:0;font-family:${SERIF};font-size:18px;line-height:1.35;color:#2D2D2D;">${que}</p>
          <p style="margin:3px 0 0;font-family:${SANS};font-size:15px;line-height:1.5;color:#6B6B6B;">${como}</p>
        </td>
      </tr>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <title>${escaparHtml(MASTERCLASS.titulo)}</title>
</head>
<body style="margin:0;padding:0;background:#FFF5F7;">
<div style="display:none;max-height:0;overflow:hidden;">Guárdatelo en el calendario y mira qué tener a mano ese día.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFF5F7" style="background:#FFF5F7;">
<tr><td align="center" style="padding:24px 10px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${CREMA}" style="max-width:560px;background:${CREMA};border:1px solid #FFD6E0;border-radius:18px;">

  <tr><td align="center" style="padding:36px 26px 0;">
    <img src="${SITIO}/logo-correo.png" alt="Posing · The Heels" width="88" height="120" style="display:block;width:88px;height:120px;border:0;" />
  </td></tr>

  <tr><td align="center" style="padding:30px 26px 0;text-align:center;">
    ${rotulo("Tu plaza está guardada")}
    <h1 style="margin:14px 0 0;font-family:${SERIF};font-weight:400;font-size:34px;line-height:1.2;color:#2D2D2D;">Estás dentro, ${primerNombre(datos.name)}</h1>
  </td></tr>

  <tr><td style="padding:30px 22px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFECF0" style="background:#FFECF0;border-radius:14px;">
      <tr><td align="center" style="padding:28px 18px 30px;text-align:center;">
        <p style="margin:0;font-family:${SERIF};font-style:italic;font-size:22px;line-height:1.3;color:#2D2D2D;">${escaparHtml(MASTERCLASS.titulo)}</p>
        <p style="margin:4px 0 0;font-family:${SANS};font-size:14px;line-height:1.5;color:#6B6B6B;">${escaparHtml(MASTERCLASS.subtitulo)}</p>
        <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 0;">
          <tr>
            <td align="right" style="padding-right:16px;text-align:right;font-family:${SANS};font-size:14px;line-height:1.5;color:#4A4A4A;">${escaparHtml(diaSemana)}<br />${escaparHtml(mes)}</td>
            <td style="font-family:${SERIF};font-size:68px;line-height:1;color:#B8436F;">${escaparHtml(numero)}</td>
            <td align="left" style="padding-left:16px;text-align:left;font-family:${SANS};font-size:14px;line-height:1.5;color:#4A4A4A;"><strong style="color:#2D2D2D;">${escaparHtml(MASTERCLASS.hora)}</strong><br />online</td>
          </tr>
        </table>
        <p style="margin:16px 0 0;font-family:${SANS};font-size:13px;line-height:1.5;color:#6B6B6B;">${escaparHtml(MASTERCLASS.duracion)}<br />${escaparHtml(MASTERCLASS.zona)}</p>
        <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 0;">
          <tr><td bgcolor="#B8436F" style="background:#B8436F;border-radius:999px;">
            <a href="${escaparHtml(enlaceCalendario())}" style="display:inline-block;padding:15px 28px;font-family:${SANS};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">Añadir a Google Calendar</a>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:28px 28px 0;">
    <p style="${parrafo}">El enlace de la sala te llega ese mismo día por email${datos.phone ? " y por WhatsApp" : ""}.</p>
  </td></tr>

  <tr><td style="padding:36px 28px 0;">
    ${rotulo("Ven preparada")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">${lista}
    </table>
  </td></tr>

  <tr><td style="padding:30px 28px 0;">
    ${rotulo("¿Quieres que te corrija?")}
    <p style="${parrafo}margin-top:10px;">Voy a corregir a ${MASTERCLASS.plazasCamara} atletas en directo. Si quieres ser una de ellas, enciende la cámara al entrar.</p>
    <p style="${parrafo}margin-top:14px;">Si no puedes a esa hora, tendrás el replay ${escaparHtml(MASTERCLASS.replayTexto)}.</p>
    <p style="margin:28px 0 0;font-family:${SERIF};font-style:italic;font-size:24px;line-height:1.3;color:#2D2D2D;">Alejandra</p>
  </td></tr>

  <tr><td style="padding:30px 28px 32px;">
    <p style="margin:0;padding-top:18px;border-top:1px solid #FBE6EC;font-family:${SANS};font-size:12px;line-height:1.6;color:#767676;">Recibes este correo porque te has apuntado a la masterclass de The Heels. Si no has sido tú, responde a este email y te saco de la lista.</p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}
