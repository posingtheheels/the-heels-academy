import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { permitirPorIp } from "@/lib/rate-limit";
import { escaparHtml } from "@/lib/html-escape";
import { normalizarEmail, pareceEmail } from "@/lib/email-normalize";
import { enviarCorreo } from "@/lib/resend";
import { correoConfirmacion } from "@/lib/correo-masterclass";
import {
  MASTERCLASS,
  FEDERACIONES,
  CATEGORIAS,
  CUANDO_COMPITES,
  SEGMENTOS,
  etiquetaDe,
  segmentar,
} from "@/lib/masterclass";

export const dynamic = "force-dynamic";

/** Lista cerrada: sólo entra en la tabla lo que existe en el formulario. */
const opcionDe = (lista: readonly { valor: string }[]) =>
  z.enum(lista.map((o) => o.valor) as [string, ...string[]]);

/**
 * Igual que la anterior pero para los desplegables que se pueden dejar sin
 * elegir. Un `<select>` vacío manda "", que no está en la lista: sin convertirlo
 * antes, el formulario entero se rechazaba por no haber elegido federación.
 */
const opcionOpcionalDe = (lista: readonly { valor: string }[]) =>
  z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    opcionDe(lista).nullable()
  );

const esquema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  // Texto libre: se escriben a mano. La segmentacion de la campana no depende
  // de estos dos campos, sino de `competeWhen`.
  federation: z.string().trim().max(80).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
  competeWhen: opcionDe(CUANDO_COMPITES),
  hasCompeted: z.boolean().optional(),
  // Obligatorio por RGPD: sin esto no se le puede escribir, y escribirle es todo
  // el sentido de la inscripción.
  consentMarketing: z.literal(true),
  consentRecording: z.boolean().optional(),
  utmSource: z.string().trim().max(80).optional().nullable(),
  utmMedium: z.string().trim().max(80).optional().nullable(),
  utmCampaign: z.string().trim().max(80).optional().nullable(),
});

/** Convierte "" en null para no llenar la tabla de cadenas vacías. */
function limpiar(valor: unknown) {
  if (typeof valor !== "string") return valor ?? null;
  const v = valor.trim();
  return v.length ? v : null;
}

export async function POST(req: NextRequest) {
  try {
    // Formulario público sin login que además dispara un correo: sin freno es un
    // buzón de spam y se come la cuota de envío del dominio.
    if (!permitirPorIp(req, "masterclass", 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            "Ya tengo tu inscripción. Si necesitas cambiar algún dato, escríbeme por WhatsApp.",
        },
        { status: 429 }
      );
    }

    const parseado = esquema.safeParse(await req.json());

    if (!parseado.success) {
      return NextResponse.json(
        { error: "Revisa el formulario: hay algún dato que no he entendido." },
        { status: 400 }
      );
    }

    const d = parseado.data;
    const email = normalizarEmail(d.email);

    if (!pareceEmail(email)) {
      return NextResponse.json(
        { error: "Ese email no parece válido. Revísalo, es donde te mando el enlace." },
        { status: 400 }
      );
    }

    const datos = {
      name: d.name.trim(),
      email,
      phone: limpiar(d.phone),
      federation: d.federation ?? null,
      category: d.category ?? null,
      competeWhen: d.competeWhen,
      hasCompeted: d.hasCompeted === true,
      consentMarketing: true,
      consentRecording: d.consentRecording === true,
      utmSource: limpiar(d.utmSource),
      utmMedium: limpiar(d.utmMedium),
      utmCampaign: limpiar(d.utmCampaign),
    };

    // Reinscribirse con el mismo correo corrige los datos en lugar de duplicar la
    // fila. Pasa más de lo que parece: se apuntan desde el móvil, se equivocan de
    // categoría y vuelven a enviar.
    const lead = await (prisma as any).lead.upsert({
      where: {
        email_edition: { email, edition: MASTERCLASS.edicion },
      },
      update: datos,
      create: { ...datos, edition: MASTERCLASS.edicion },
    });

    // Los dos envíos van después de guardar y con su propio try/catch: si Resend
    // falla, la inscripción ya está en la base de datos y sería absurdo
    // devolverle un error a quien acaba de apuntarse.
    await confirmarALaAtleta(datos);
    await avisarALaAcademia(datos);

    return NextResponse.json({ success: true, id: lead.id });
  } catch (error) {
    console.error("Error guardando inscripción a la masterclass:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

/** Confirmación a la inscrita. Es el email que decide si se acuerda ese día. */
async function confirmarALaAtleta(datos: Record<string, any>) {
  if (!process.env.RESEND_API_KEY) return;

  try {
    await enviarCorreo({
      from: "The Heels <soporte@posingtheheels.com>",
      to: datos.email,
      subject: `Estás dentro — ${MASTERCLASS.fechaTexto} a las ${MASTERCLASS.hora}`,
      html: correoConfirmacion({ name: datos.name, phone: datos.phone }),
    });
  } catch (error) {
    console.error("No se pudo confirmar la inscripción por email:", error);
  }
}

/** Aviso a la academia, con el segmento ya calculado para no tener que mirarlo. */
async function avisarALaAcademia(datos: Record<string, any>) {
  if (!process.env.RESEND_API_KEY) return;

  const destinatario = process.env.ADMIN_EMAIL || "posingtheheels@gmail.com";
  const segmento = SEGMENTOS[segmentar(datos.competeWhen)];

  const fila = (titulo: string, valor: string) =>
    `<tr><td style="padding:5px 0;color:#777;">${titulo}</td>` +
    `<td style="padding:5px 0;text-align:right;font-weight:600;color:#333;">${escaparHtml(valor)}</td></tr>`;

  try {
    await enviarCorreo({
      from: "Masterclass The Heels <soporte@posingtheheels.com>",
      to: destinatario,
      replyTo: datos.email,
      subject: `👠 Inscripción de ${escaparHtml(datos.name)} · ${segmento.etiqueta}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #f0f0f0;border-radius:12px;">
          <h2 style="color:#333;border-bottom:2px solid #ffccd5;padding-bottom:10px;">Nueva inscripción a la masterclass</h2>
          <p style="margin:12px 0;color:#555;">
            <strong>${escaparHtml(datos.name)}</strong> · ${escaparHtml(datos.email)}
            ${datos.phone ? ` · ${escaparHtml(datos.phone)}` : ""}
          </p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            ${fila("Federación", etiquetaDe(FEDERACIONES, datos.federation))}
            ${fila("Categoría", etiquetaDe(CATEGORIAS, datos.category))}
            ${fila("Cuándo compite", etiquetaDe(CUANDO_COMPITES, datos.competeWhen))}
            ${fila("Ha competido antes", datos.hasCompeted ? "Sí" : "No")}
            ${datos.utmSource ? fila("Canal", `${datos.utmSource}${datos.utmCampaign ? " / " + datos.utmCampaign : ""}`) : ""}
          </table>
          <div style="background:#FFF5F7;border-radius:10px;padding:14px;">
            <p style="margin:0 0 4px;color:#B8436F;font-weight:600;">${escaparHtml(segmento.etiqueta)} → ${escaparHtml(segmento.oferta)}</p>
            <p style="margin:0;color:#777;font-size:13px;">${escaparHtml(segmento.descripcion)}</p>
          </div>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="font-size:12px;color:#999;">Lista completa en /admin/masterclass</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("No se pudo avisar de la inscripción por email:", error);
  }
}
