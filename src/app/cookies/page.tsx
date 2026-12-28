import type { Metadata } from "next";
import Link from "next/link";
import EnlaceCookies from "@/components/consent/EnlaceCookies";
import { CONTACTO } from "@/lib/contacto";

export const metadata: Metadata = {
  title: "Política de cookies | The Heels",
  description:
    "Qué cookies usa posingtheheels.com, para qué sirven, quién las pone y cómo cambiar tu decisión.",
};

const COOKIES = [
  {
    nombre: "_fbp",
    quien: "Meta Platforms (propia, la crea el píxel)",
    para: "Reconocer el navegador entre visitas para medir los anuncios",
    dura: "3 meses",
  },
  {
    nombre: "_fbc",
    quien: "Meta Platforms (propia, la crea el píxel)",
    para: "Recordar que llegaste desde un anuncio de Facebook o Instagram",
    dura: "3 meses",
  },
  {
    nombre: "fr y otras de facebook.com",
    quien: "Meta Platforms (de terceros)",
    para: "Medir y mostrar anuncios; Meta las gestiona en su dominio",
    dura: "Hasta 3 meses",
  },
];

/** Las pone NextAuth, incluso sin haber entrado: el layout consulta la sesión. */
const TECNICAS = [
  {
    nombre: "__Host-next-auth.csrf-token",
    para: "protege el acceso a tu cuenta frente a envíos falsos",
    dura: "hasta que cierras el navegador",
  },
  {
    nombre: "__Secure-next-auth.callback-url",
    para: "recuerda a qué página volver después de entrar",
    dura: "hasta que cierras el navegador",
  },
  {
    nombre: "__Secure-next-auth.session-token",
    para: "mantiene tu sesión abierta, sólo si entras con tu cuenta",
    dura: "30 días",
  },
];

/** La política de cookies. Corta y en claro: sólo hay una herramienta de medición. */
export default function CookiesPage() {
  return (
    <main className="bg-cream-50 min-h-screen">
      <header className="section-sm bg-white border-b border-blush-100">
        <div className="container-app">
          <Link href="/" className="leading-none inline-block">
            <span className="block text-[10px] tracking-[0.42em] uppercase text-charcoal-lighter">
              Posing
            </span>
            <span className="block font-heading text-xl font-bold tracking-[0.14em] text-charcoal">
              THE HEELS
            </span>
          </Link>
        </div>
      </header>

      <section className="section-sm">
        <div className="container-app max-w-2xl">
          <p className="text-xs tracking-[0.3em] uppercase text-blush-700 font-medium">
            Política de cookies
          </p>
          <h1 className="font-heading text-4xl md:text-5xl text-charcoal font-light mt-4 leading-[1.08]">
            Qué guarda esta web
            <br />
            <span className="italic text-blush-700">en tu navegador</span>.
          </h1>

          <div className="space-y-4 text-sm md:text-base text-charcoal-light mt-8 leading-relaxed">
            <p>
              Una cookie es un pequeño archivo que una web guarda en tu
              navegador. Esta web, posingtheheels.com, de Alejandra Sanchis
              (The Heels), usa sólo las que se explican aquí.
            </p>
          </div>

          <h2 className="font-heading text-2xl text-charcoal mt-10">
            Cookies técnicas (siempre)
          </h2>
          <p className="text-sm md:text-base text-charcoal-light mt-4 leading-relaxed">
            Hacen falta para que funcione el área de alumnas. No sirven para
            seguirte y, por eso, no se pide permiso para ellas.
          </p>
          <ul className="space-y-2 text-sm text-charcoal-light mt-4 leading-relaxed">
            {TECNICAS.map((c) => (
              <li key={c.nombre}>
                <code className="font-mono text-xs text-charcoal break-all">{c.nombre}</code>:{" "}
                {c.para}. Dura {c.dura}.
              </li>
            ))}
          </ul>

          <h2 className="font-heading text-2xl text-charcoal mt-10">
            Cookies de Meta (sólo si las aceptas)
          </h2>
          <div className="space-y-4 text-sm md:text-base text-charcoal-light mt-4 leading-relaxed">
            <p>
              Uso el píxel de Meta, la herramienta de Meta Platforms (la
              empresa de Facebook e Instagram), para saber qué anuncios de
              Meta Ads funcionan: cuántas personas llegan desde un anuncio y
              cuántas acaban, por ejemplo, apuntándose a la masterclass o
              pidiendo el dossier. No se le manda tu nombre, tu correo ni tu
              teléfono.
            </p>
            <p>
              El píxel no se carga hasta que pulsas «Aceptar» en el aviso de
              cookies. Si pulsas «Rechazar», o no eliges nada, no se carga y
              la web funciona exactamente igual.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-blush-200 text-charcoal">
                  <th className="py-2 pr-4 font-medium">Cookie</th>
                  <th className="py-2 pr-4 font-medium">Quién la pone</th>
                  <th className="py-2 pr-4 font-medium">Para qué</th>
                  <th className="py-2 font-medium">Duración</th>
                </tr>
              </thead>
              <tbody className="text-charcoal-light">
                {COOKIES.map((c) => (
                  <tr key={c.nombre} className="border-b border-blush-100 align-top">
                    <td className="py-3 pr-4 font-mono text-xs text-charcoal">{c.nombre}</td>
                    <td className="py-3 pr-4">{c.quien}</td>
                    <td className="py-3 pr-4">{c.para}</td>
                    <td className="py-3">{c.dura}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-sm text-charcoal-light mt-4 leading-relaxed">
            Meta trata esos datos según su propia{" "}
            <a
              href="https://www.facebook.com/privacy/policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blush-700 underline"
            >
              política de privacidad
            </a>
            , y puede transferirlos fuera de la Unión Europea.
          </p>

          <h2 className="font-heading text-2xl text-charcoal mt-10">
            Tu decisión (siempre)
          </h2>
          <div className="space-y-4 text-sm md:text-base text-charcoal-light mt-4 leading-relaxed">
            <p>
              Para no preguntarte en cada visita, la web guarda lo que
              eliges en el almacenamiento local de tu navegador, con la clave{" "}
              <code className="font-mono text-xs text-charcoal">th-cookies</code>
              . No es una cookie de seguimiento: no sale de tu navegador ni
              se manda a nadie, y sólo dice «aceptadas» o «rechazadas».
            </p>
            <p>
              Si compras un vale y habías aceptado las cookies, se apunta
              también ahí (<code className="font-mono text-xs text-charcoal">th-purchase-…</code>)
              para no contar dos veces la misma compra.
            </p>
          </div>

          <h2 className="font-heading text-2xl text-charcoal mt-10">
            Cómo cambiar de opinión
          </h2>
          <div className="space-y-4 text-sm md:text-base text-charcoal-light mt-4 leading-relaxed">
            <p>
              En cualquier momento, con el enlace «Cookies» del pie de página
              o con este botón, vuelve a salir el aviso y eliges otra vez. Si
              las habías aceptado y ahora las rechazas, se borran las cookies
              de Meta de esta web y la página se recarga sin el píxel.
            </p>
            <EnlaceCookies className="rounded-full border border-blush-300 bg-blush-100 px-5 py-2.5 text-sm font-medium uppercase tracking-wider text-charcoal transition-colors hover:bg-blush-200" />
            <p>
              También puedes borrar o bloquear las cookies desde la
              configuración de tu navegador.
            </p>
            <p>
              ¿Dudas? Escríbeme a{" "}
              <a href={`mailto:${CONTACTO.email}`} className="text-blush-700 underline">
                {CONTACTO.email}
              </a>
              .
            </p>
          </div>

          <p className="text-xs text-charcoal-lighter mt-10">
            Última actualización: diciembre de 2026.
          </p>
        </div>
      </section>

      <footer className="py-10 text-center border-t border-blush-100">
        <p className="text-xs tracking-[0.3em] uppercase text-charcoal-lighter">
          The Heels
        </p>
        <p className="text-xs text-charcoal-lighter mt-2">
          Alejandra Sanchis ·{" "}
          <Link href="/" className="hover:text-blush-700 transition-colors">
            posingtheheels.com
          </Link>
        </p>
        <p className="text-xs text-charcoal-lighter mt-2">
          <Link href="/privacidad" className="hover:text-blush-700 transition-colors">
            Aviso legal y privacidad
          </Link>
        </p>
      </footer>
    </main>
  );
}
