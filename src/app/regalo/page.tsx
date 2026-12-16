import type { Metadata } from "next";
import Link from "next/link";
import { Check, Gift, Mail, CreditCard } from "lucide-react";
import {
  REFERENCIAS,
  PASOS,
  CADUCIDAD,
  MOMENTOS_DE_ENTREGA,
} from "@/lib/regalo";
import { CONTACTO, enlaceWhatsapp } from "@/lib/contacto";
import EnlaceCookies from "@/components/consent/EnlaceCookies";

export const metadata: Metadata = {
  title: "Regala posing | The Heels",
  description:
    "Regálale clases de posing de competición. Eliges, pagas con tarjeta sin crear ninguna cuenta y te llega un vale en PDF con su nombre y tu mensaje.",
  openGraph: {
    title: "Regala posing — The Heels",
    description:
      "El regalo para quien se sube a una tarima. Llega en un vale con su nombre y tu mensaje.",
    type: "website",
  },
};

const ICONOS = [CreditCard, Gift, Mail];

/**
 * Los enlaces de pago salen de variables de entorno. Sin esto la pagina se
 * prerenderiza al compilar y se queda con los valores de ese momento: cambiar
 * un enlace en Vercel obligaria a volver a desplegar para que surtiera efecto.
 * Es una pagina sin base de datos, asi que renderizarla por peticion no cuesta
 * nada y permite corregir un enlace en caliente.
 */
export const dynamic = "force-dynamic";

/**
 * La página de la campaña de navidad.
 *
 * Le habla a QUIEN REGALA, que no sabe nada de posing: nada de cuartos de giro
 * ni de criterios de jueces. Y sin navegación del sitio, igual que la de la
 * masterclass: el único enlace que sale de aquí es el logo.
 */
export default function RegaloPage() {
  return (
    <main className="bg-cream-50">
      {/* Cabecera */}
      <header className="section-sm bg-white border-b border-blush-100">
        <div className="container-app flex items-center justify-between">
          <Link href="/" className="leading-none">
            <span className="block text-[10px] tracking-[0.42em] uppercase text-charcoal-lighter">
              Posing
            </span>
            <span className="block font-heading text-xl font-bold tracking-[0.14em] text-charcoal">
              THE HEELS
            </span>
          </Link>
          <span className="text-xs tracking-[0.2em] uppercase text-charcoal-lighter hidden sm:block">
            Regalo
          </span>
        </div>
      </header>

      {/* Portada */}
      <section className="section bg-gradient-to-b from-white to-blush-50/40">
        <div className="container-app max-w-3xl text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-blush-700 font-medium">
            Para quien no sabe qué regalarle
          </p>
          <h1 className="font-heading text-4xl md:text-6xl text-charcoal font-light mt-5 leading-[1.05]">
            El regalo que quiere
            <br />
            <span className="italic text-blush-700">tu novia</span>.
          </h1>
          <p className="font-heading text-xl md:text-2xl text-charcoal-light italic mt-4">
            Tu amiga. Tu hija. La que compite.
          </p>
          <p className="text-sm md:text-base text-charcoal-light max-w-xl mx-auto mt-6 leading-relaxed">
            Lleva meses entrenando para subirse a una tarima, en bikini y
            tacones, delante de un jurado. Y ahí arriba no la puntúan solo por
            el cuerpo: la puntúan por cómo se coloca, cómo gira, cómo camina y
            dónde mira. Eso se llama posing, y se entrena.
          </p>
          <p className="text-sm text-charcoal-light max-w-xl mx-auto mt-4 leading-relaxed">
            Soy Alejandra, entrenadora de posing de competición, y es a lo que
            me dedico.
          </p>
        </div>
      </section>

      {/* Las referencias */}
      <section id="referencias" className="section-sm bg-white">
        <div className="container-app max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl text-charcoal font-light italic">
              Tres formas de regalárselo
            </h2>
            <div className="divider" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {REFERENCIAS.map((r) => (
              <div
                key={r.id}
                className={
                  r.destacada
                    ? "card border-blush-300 ring-1 ring-blush-200"
                    : "card"
                }
              >
                <p className="text-[11px] tracking-[0.2em] uppercase text-blush-700 font-medium">
                  {r.gancho}
                </p>
                <h3 className="font-heading text-2xl text-charcoal font-medium mt-2 leading-tight">
                  {r.nombre}
                </h3>

                <p className="font-heading text-4xl font-bold text-charcoal mt-4">
                  {r.precio} €
                </p>

                <p className="text-sm text-charcoal-light mt-4 mb-5 leading-relaxed">
                  {r.descripcion}
                </p>

                <ul className="space-y-2.5 mb-7">
                  {r.incluye.map((linea) => (
                    <li
                      key={linea}
                      className="flex items-start gap-2.5 text-sm text-charcoal-light"
                    >
                      <Check
                        size={14}
                        className="text-blush-500 mt-0.5 shrink-0"
                      />
                      {linea}
                    </li>
                  ))}
                </ul>

                {r.enlace ? (
                  <a
                    href={r.enlace}
                    className="btn-primary w-full"
                    rel="noopener"
                  >
                    Regalar esto
                  </a>
                ) : (
                  /*
                    Sin enlace de pago configurado no se enseña un botón que no
                    lleva a ningún sitio: se dice que falta y se da el WhatsApp,
                    que es lo que de verdad resuelve la venta mientras tanto.
                  */
                  <p className="text-xs text-charcoal-lighter text-center leading-relaxed border border-blush-100 rounded-full px-4 py-3">
                    Escríbeme y lo cerramos en un minuto
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-charcoal-lighter text-center mt-8">
            Si sois varios, podéis ir a medias: paga uno y os lo repartís
            después.
          </p>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="section-sm bg-blush-50/40">
        <div className="container-app max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl text-charcoal font-light italic">
              Cómo funciona
            </h2>
            <div className="divider" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PASOS.map((p, i) => {
              const Icono = ICONOS[i];
              return (
                <div key={p.titulo} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-white border border-blush-200 flex items-center justify-center mx-auto">
                    <Icono size={18} className="text-blush-700" />
                  </div>
                  <h3 className="font-heading text-lg text-charcoal font-medium mt-4">
                    {p.titulo}
                  </h3>
                  <p className="text-sm text-charcoal-light mt-2 leading-relaxed">
                    {p.texto}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="card-flat mt-10">
            <p className="text-xs tracking-[0.2em] uppercase text-charcoal-lighter mb-3">
              Cuándo se lo das
            </p>
            <div className="flex flex-wrap gap-2">
              {MOMENTOS_DE_ENTREGA.map((m) => (
                <span
                  key={m}
                  className="text-sm text-charcoal-light bg-white border border-blush-100 rounded-full px-4 py-1.5"
                >
                  {m}
                </span>
              ))}
            </div>
            <p className="text-xs text-charcoal-lighter mt-4 leading-relaxed">
              El vale te lo mando a ti en cuanto esté, casi siempre el mismo
              día. A partir de ahí es tuyo: se lo reenvías o se lo imprimes
              cuando quieras. Tiene hasta el 31 de marzo para canjearlo.
            </p>
          </div>
        </div>
      </section>

      {/* Para ella */}
      <section className="section-sm bg-white">
        <div className="container-app max-w-2xl text-center">
          <h2 className="font-heading text-2xl md:text-3xl text-charcoal font-light">
            ¿Y si la que compite{" "}
            <span className="italic text-blush-700">eres tú</span>?
          </h2>
          <p className="text-sm text-charcoal-light mt-4 leading-relaxed">
            Entonces esta página no es para ti, es para quien te pregunte qué
            quieres. Te he escrito la carta: la descargas, se la reenvías y ya
            está.
          </p>
          <a
            href="/regalo/carta-reyes.pdf"
            className="btn-secondary mt-6"
            target="_blank"
            rel="noopener"
          >
            Descargar mi carta a los Reyes
          </a>
        </div>
      </section>

      {/* Condiciones */}
      <section className="section-sm bg-cream-50 border-t border-blush-100">
        <div className="container-app max-w-2xl">
          <p className="text-xs tracking-[0.2em] uppercase text-charcoal-lighter mb-4">
            Lo que conviene saber
          </p>
          <ul className="space-y-3 text-sm text-charcoal-light leading-relaxed">
            <li>
              El vale es <strong className="text-charcoal">nominativo</strong> y
              se puede canjear{" "}
              <strong className="text-charcoal">hasta el {CADUCIDAD}</strong>.
              Después de esa fecha caduca.
            </li>
            <li>
              Las clases se reservan desde su cuenta, que se crea gratis en un
              minuto. Yo le acredito el bono en cuanto me diga el código del
              vale.
            </li>
            <li>
              El vale no se canjea por dinero ni se devuelve el importe, pero{" "}
              <strong className="text-charcoal">
                se puede poner a nombre de otra persona
              </strong>{" "}
              si te has equivocado de destinataria.
            </li>
            <li>
              La plaza del programa de doce semanas está sujeta a disponibilidad
              del grupo: si al canjear ya está lleno, pasa al siguiente o se
              devuelve el importe íntegro.
            </li>
          </ul>
        </div>
      </section>

      {/*
        Antes de pagar es cuando más dudas hay —cuál le encaja, si sirve para
        alguien que no ha competido nunca— y no había forma de preguntarlas.
      */}
      <section className="section-sm bg-blush-50">
        <div className="container-app max-w-xl text-center">
          <p className="text-xs tracking-[0.25em] uppercase text-charcoal-lighter">
            ¿No sabes cuál elegir?
          </p>
          <h2 className="font-heading text-2xl text-charcoal mt-3">
            Pregúntame y te digo
          </h2>
          <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
            Cuéntame en qué punto está ella —si compite, si ha competido alguna
            vez, cuándo— y te digo cuál le encaja. Contesto yo.
          </p>

          <div className="flex flex-wrap gap-3 justify-center mt-7">
            {enlaceWhatsapp("Hola Alejandra, quiero regalar posing y no sé cuál elegir") && (
              <a
                href={enlaceWhatsapp("Hola Alejandra, quiero regalar posing y no sé cuál elegir")}
                target="_blank"
                rel="noopener"
                className="btn-primary"
              >
                Escríbeme por WhatsApp
              </a>
            )}
            <a
              href={`mailto:${CONTACTO.email}?subject=${encodeURIComponent("Regalar posing")}`}
              className="btn-secondary"
            >
              {CONTACTO.email}
            </a>
          </div>
        </div>
      </section>

      <footer className="py-10 text-center border-t border-blush-100">
        <p className="text-xs tracking-[0.3em] uppercase text-charcoal-lighter">
          The Heels
        </p>
        <p className="text-xs text-charcoal-lighter mt-2">
          Alejandra Sanchis · posingtheheels.com
        </p>
        <p className="mt-2">
          <EnlaceCookies className="text-xs text-charcoal-lighter hover:text-blush-700 transition-colors" />
        </p>
      </footer>
    </main>
  );
}
