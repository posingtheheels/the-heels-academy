import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { permitirPorIp } from "@/lib/rate-limit";
import { escaparHtml } from "@/lib/html-escape";
import { normalizarEmail, pareceEmail } from "@/lib/email-normalize";
import { resend } from "@/lib/resend";
import { CUANDO_COMPITES, etiquetaDe } from "@/lib/masterclass";
import { DOSSIER } from "@/lib/dossier";

export const dynamic = "force-dynamic";

const esquema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().max(160),
  competeWhen: z.enum(
    CUANDO_COMPITES.map((o) => o.valor) as [string, ...string[]]
  ),
  // Obligatorio por RGPD: sin esto no se le puede escribir, y escribirle es
  // justo lo que ha venido a pedir.
  consentMarketing: z.literal(true),
  utmSource: z.string().trim().max(80).optional().nullable(),
  utmMedium: z.string().trim().max(80).optional().nullable(),
  utmCampaign: z.string().trim().max(80).optional().nullable(),
});

const limpiar = (v: unknown) => {
  if (typeof v !== "string") return v ?? null;
  const s = v.trim();
  return s.length ? s : null;
};

export async function POST(req: NextRequest) {
  try {
    // Cinco por hora y conexión: corta a quien machaque el formulario para
    // reventar la cuota de correo del dominio, sin molestar a nadie real.
    if (!permitirPorIp(req, "dossier", 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Ya te lo he mandado. Mira también en spam, o escríbeme." },
        { status: 429 }
      );
    }

    const cuerpo = await req.json();
    const r = esquema.safeParse(cuerpo);
    if (!r.success) {
      return NextResponse.json({ error: "Datos no válidos" }, { status: 400 });
    }

    const d = r.data;
    const email = normalizarEmail(d.email);
    if (!pareceEmail(email)) {
      return NextResponse.json({ error: "Email no válido" }, { status: 400 });
    }

    const datos = {
      name: d.name.trim(),
      email,
      competeWhen: d.competeWhen,
      consentMarketing: true,
      utmSource: limpiar(d.utmSource),
      utmMedium: limpiar(d.utmMedium),
      utmCampaign: limpiar(d.utmCampaign),
    };

    // Pedirlo dos veces corrige los datos en lugar de duplicar la fila. Pasa
    // mucho desde historias: lo piden, no encuentran el correo y lo repiten.
    await (prisma as any).lead.upsert({
      where: { email_edition: { email, edition: DOSSIER.lista } },
      update: datos,
      create: { ...datos, edition: DOSSIER.lista },
    });

    // El envío va después de guardar y con su propio try/catch: si Resend
    // falla, el correo ya está en la lista y es absurdo devolverle un error.
    const enviado = await mandarDossier(datos, req);
    avisarALaAcademia(datos).catch(() => {});

    return NextResponse.json({ success: true, enviado });
  } catch (error) {
    console.error("Error guardando la petición del dossier:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

/** El correo con el dossier. Es lo único que ha venido a buscar. */
async function mandarDossier(datos: Record<string, any>, req: NextRequest) {
  if (!process.env.RESEND_API_KEY) return false;

  const nombre = escaparHtml(datos.name.split(" ")[0]);

  // El dominio sale de la propia petición y sólo después de NEXTAUTH_URL. Al
  // revés es una trampa: en local NEXTAUTH_URL vale "http://localhost:3000", y
  // si alguna vez se queda así en producción el enlace del correo saldría roto
  // sin que nada fallara por ningún lado.
  const base = new URL(req.url).origin || process.env.NEXTAUTH_URL || "";
  const enlace = base.replace(/\/$/, "") + DOSSIER.pdf;

  try {
    await resend.emails.send({
      from: "The Heels <soporte@posingtheheels.com>",
      to: datos.email,
      subject: "Tu dossier de Camino a la Tarima",
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#4A4A4A;line-height:1.6;">
          <p style="font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#999;margin:0;">Posing</p>
          <p style="font-family:Georgia,serif;font-size:20px;font-weight:bold;letter-spacing:.1em;color:#2D2D2D;margin:4px 0 28px;">THE HEELS</p>

          <p>Hola ${nombre},</p>

          <p>Aquí lo tienes. Son seis páginas y está todo: los nueve apartados con
          los que te puntúa un juez, las doce semanas fase por fase, qué incluye,
          qué no es, cuánto cuesta y cómo se entra.</p>

          <p style="margin:28px 0;">
            <a href="${enlace}"
               style="display:inline-block;background:#F8C8DC;color:#2D2D2D;text-decoration:none;
                      padding:14px 28px;border-radius:999px;font-weight:600;font-size:14px;
                      letter-spacing:.08em;text-transform:uppercase;">
              Ver el dossier
            </a>
          </p>

          <p>Léelo con calma. Si después te encaja, el siguiente paso es la ficha:
          son diez minutos y luego hablamos quince. No compromete a nada.</p>

          <p>Y si tienes cualquier duda, respóndeme a este correo. Lo leo yo.</p>

          <p style="margin-top:28px;">Alejandra</p>

          <hr style="border:none;border-top:1px solid #eee;margin:28px 0 14px;" />
          <p style="font-size:11px;color:#999;margin:0;">
            Recibes esto porque lo has pedido en posingtheheels.com.
            Si no quieres más correos, respóndeme y te saco de la lista.
          </p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("No se pudo mandar el dossier:", error);
    return false;
  }
}

/** Aviso a la academia. Con el reply-to puesto para poder contestarle directamente. */
async function avisarALaAcademia(datos: Record<string, any>) {
  if (!process.env.RESEND_API_KEY) return;

  const destinatario = process.env.ADMIN_EMAIL || "posingtheheels@gmail.com";
  const cuando = etiquetaDe(CUANDO_COMPITES, datos.competeWhen);

  try {
    await resend.emails.send({
      from: "The Heels <soporte@posingtheheels.com>",
      to: destinatario,
      replyTo: datos.email,
      subject: `📄 ${escaparHtml(datos.name)} ha pedido el dossier · ${escaparHtml(cuando)}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;">
          <h2 style="color:#333;border-bottom:2px solid #ffccd5;padding-bottom:10px;">Dossier pedido</h2>
          <p><strong>${escaparHtml(datos.name)}</strong> · ${escaparHtml(datos.email)}</p>
          <p style="color:#555;">Compite: <strong>${escaparHtml(cuando)}</strong></p>
          ${datos.utmSource ? `<p style="color:#999;font-size:13px;">Canal: ${escaparHtml(datos.utmSource)}${datos.utmMedium ? " / " + escaparHtml(datos.utmMedium) : ""}</p>` : ""}
          <p style="font-size:12px;color:#999;">Ya tiene el dossier en su correo. La lista está en /admin/masterclass.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("No se pudo avisar de la petición del dossier:", error);
  }
}
