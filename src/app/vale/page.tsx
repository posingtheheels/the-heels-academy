import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { REFERENCIAS, CADUCIDAD } from "@/lib/regalo";
import { codigoDeSesion } from "@/lib/vale-codigo";
import { CONTACTO, enlaceWhatsapp, WHATSAPP_LEGIBLE } from "@/lib/contacto";
import BotonImprimir from "@/components/regalo/BotonImprimir";
import CompraMeta from "@/components/regalo/CompraMeta";
import AvisoNavegadorIntegrado from "@/components/regalo/AvisoNavegadorIntegrado";
import { navegadorIntegrado } from "@/lib/navegador-integrado";

/**
 * El vale, en pantalla, nada más pagar.
 *
 * Los enlaces de pago de Stripe redirigen aquí con `?session_id=...`. La página
 * lee ese pago, saca el nombre y el mensaje que acaba de escribir quien regala
 * y le enseña el vale ya montado, listo para una captura o para imprimirlo.
 *
 * Por qué existe: la campaña promete que a las 23:00 del 24 todavía hay regalo.
 * El PDF lo genera Alejandra a mano, y a esa hora no está delante del
 * ordenador. Esto cubre justo ese hueco sin montar envíos automáticos.
 *
 * Sin base de datos a propósito: el código se deriva de la sesión de Stripe
 * (ver `lib/vale-codigo.js`), así que la misma compra da siempre el mismo y no
 * hay nada que guardar ni que migrar en producción.
 */

export const metadata: Metadata = {
  title: "Tu vale regalo | The Heels",
  // No es una página para encontrar en Google: se llega sólo desde el pago.
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Lo que escribió quien compra, buscado por la etiqueta del campo. */
function campo(sesion: any, busca: RegExp): string {
  const campos = sesion?.custom_fields || [];
  const encontrado = campos.find((c: any) =>
    busca.test(String(c?.label?.custom || c?.key || ""))
  );
  const valor = encontrado?.text?.value ?? encontrado?.dropdown?.value ?? "";
  return String(valor || "").trim();
}

export default async function ValePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: id } = await searchParams;

  if (!id) return <Aviso titulo="Aquí no hay ningún vale" />;

  let sesion: any = null;
  try {
    sesion = await stripe.checkout.sessions.retrieve(id, {
      expand: ["line_items"],
    });
  } catch {
    return <Aviso titulo="No encuentro ese pago" />;
  }

  if (sesion?.payment_status !== "paid") {
    return (
      <Aviso
        titulo="Este pago no está completado"
        texto="Si crees que sí lo está, escríbeme y lo miro: soporte@posingtheheels.com"
      />
    );
  }

  // Qué compró. El importe es lo más fiable: no depende de cómo se llame el
  // producto en Stripe, que ahí los nombres se tocan.
  const importe = (sesion.amount_total ?? 0) / 100;
  const ref = REFERENCIAS.find((r) => r.precio === importe);
  const nombreProducto =
    ref?.nombre || sesion.line_items?.data?.[0]?.description || "Tu regalo";

  const para = campo(sesion, /qui[eé]n/i) || "";
  const mensaje = campo(sesion, /mensaje/i);
  const de = sesion.customer_details?.name || "";
  const codigo = codigoDeSesion(sesion.id);
  // Dentro de Instagram, Facebook o TikTok no se puede imprimir ni descargar.
  const integrado = navegadorIntegrado(headers().get("user-agent"));
  // Ahí la salida es una captura: el vale, más apretado, cabe en una pantalla.
  const a = (normal: string, apretado: string) => (integrado ? apretado : normal);

  return (
    <main
      className="min-h-screen bg-blush-50 py-10 px-5 print:bg-white print:py-0
                 print:flex print:items-center print:justify-center"
    >
      <CompraMeta valor={importe} codigo={codigo} />
      <div className="max-w-xl mx-auto">
        {integrado && (
          <AvisoNavegadorIntegrado app={integrado.app} android={integrado.android} />
        )}

        <div className="text-center mb-7 print:hidden">
          <p className="text-xs tracking-[0.25em] uppercase text-charcoal-lighter">
            Pago recibido
          </p>
          <h1 className="font-heading text-3xl text-charcoal mt-2">
            Ya tienes su regalo
          </h1>
          <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
            <strong className="text-charcoal">Esto es el vale.</strong> Guárdalo,
            imprímelo o mándaselo tal cual: lleva su nombre, tu mensaje y el
            código con el que lo canjea.
          </p>
        </div>

        {/* El vale */}
        <div
          id="vale"
          className="scroll-mt-4 bg-white rounded-2xl border border-blush-100 shadow-sm overflow-hidden print:shadow-none print:border-charcoal/20"
        >
          <div className={`bg-blush-700 text-white px-8 ${a("py-5", "py-3")} text-center print:bg-white print:text-charcoal`}>
            <p className="text-[10px] tracking-[0.3em] uppercase opacity-80">
              Posing
            </p>
            <p className="font-heading text-xl tracking-[0.12em] font-bold">
              THE HEELS
            </p>
          </div>

          <div className={`${a("px-8 py-9", "px-6 py-6")} text-center print:px-10 print:py-12`}>
            <p className="text-xs tracking-[0.25em] uppercase text-charcoal-lighter">
              Para
            </p>
            <p className={`font-heading ${a("text-4xl", "text-3xl")} text-charcoal mt-2 break-words`}>
              {para || "ti"}
            </p>

            <div className={`h-px bg-blush-100 ${a("my-7", "my-5")}`} />

            <p className="text-xs tracking-[0.25em] uppercase text-charcoal-lighter">
              Tu regalo
            </p>
            <p className="font-heading text-2xl text-charcoal mt-2">
              {nombreProducto}
            </p>
            {ref?.detalleVale && (
              <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
                {ref.detalleVale}
              </p>
            )}

            {mensaje && (
              <p className={`font-heading text-xl text-charcoal-light italic ${a("mt-7", "mt-5")} leading-snug break-words`}>
                «{mensaje}»
              </p>
            )}
            {de && (
              <p className="text-sm text-charcoal-lighter mt-2">— {de}</p>
            )}

            <div className={`${a("mt-8", "mt-5")} inline-block bg-blush-50 border border-blush-100 rounded-xl px-7 ${a("py-4", "py-3")}`}>
              <p className="text-[10px] tracking-[0.25em] uppercase text-charcoal-lighter">
                Tu código
              </p>
              <p className="font-mono text-2xl tracking-[0.12em] text-charcoal mt-1">
                {codigo}
              </p>
            </div>

            <div className={`h-px bg-blush-100 ${a("mt-9 mb-6", "mt-6 mb-4")}`} />

            <p className="text-xs text-charcoal-lighter leading-relaxed">
              Para canjearlo, escribe con este código a{" "}
              <span className="text-charcoal">{CONTACTO.email}</span>
              {WHATSAPP_LEGIBLE ? (
                <>
                  {" "}
                  o al WhatsApp{" "}
                  <span className="text-charcoal whitespace-nowrap">
                    {WHATSAPP_LEGIBLE}
                  </span>
                </>
              ) : null}
              . Válido hasta el {CADUCIDAD}.
            </p>

            {/* Sólo en papel: una hoja suelta sin marca no parece de nadie. */}
            <p className="hidden print:block text-[10px] tracking-[0.25em] uppercase text-charcoal-lighter mt-10">
              The Heels · Alejandra Sanchis · posingtheheels.com
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3 justify-center print:hidden">
          {integrado ? (
            <p className="w-full text-center text-sm text-charcoal-light">
              Haz una captura de pantalla del vale para guardarlo.
            </p>
          ) : (
            <BotonImprimir />
          )}
          <Link href="/regalo" className="btn-secondary">
            Volver
          </Link>
        </div>

        {/*
          Quien acaba de pagarle noventa euros a alguien que no conoce necesita
          ver dónde escribir. Antes esto no estaba en ninguna parte.
        */}
        <div className="card-flat mt-8 text-center print:hidden">
          <p className="text-xs tracking-[0.2em] uppercase text-charcoal-lighter">
            ¿Alguna duda?
          </p>
          <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
            Escríbeme y te contesto yo. Si quieres el vale en PDF, cambiar el
            mensaje o preguntarme cualquier cosa, por aquí:
          </p>

          <div className="flex flex-wrap gap-3 justify-center mt-5">
            {enlaceWhatsapp(`Hola Alejandra, te escribo por el vale ${codigo}`) && (
              <a
                href={enlaceWhatsapp(`Hola Alejandra, te escribo por el vale ${codigo}`)}
                target="_blank"
                rel="noopener"
                className="btn-secondary"
              >
                WhatsApp
              </a>
            )}
            <a
              href={`mailto:${CONTACTO.email}?subject=${encodeURIComponent("Vale " + codigo)}`}
              className="btn-secondary"
            >
              {CONTACTO.email}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

/** Cuando no hay pago que enseñar. Sin dramatismo y con salida. */
function Aviso({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <main className="min-h-screen bg-blush-50 flex items-center justify-center px-5">
      <div className="card max-w-md text-center">
        <h1 className="font-heading text-2xl text-charcoal">{titulo}</h1>
        <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
          {texto ||
            "Esta página enseña el vale justo después de pagar. Si ya has comprado uno, te llega también por email."}
        </p>
        <Link href="/regalo" className="btn-primary mt-7 inline-block">
          Ver los regalos
        </Link>
      </div>
    </main>
  );
}
