import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import FormularioDossier from "@/components/programa/FormularioDossier";
import { DOSSIER, LO_QUE_LLEVA } from "@/lib/dossier";
import { PROGRAMA } from "@/lib/programa";
import EnlaceCookies from "@/components/consent/EnlaceCookies";

export const metadata: Metadata = {
  title: `${DOSSIER.titulo} | Camino a la Tarima — The Heels`,
  description:
    "El dossier del programa de posing de competición de doce semanas: los nueve apartados que puntúa un juez, las fases, qué incluye y cuánto cuesta. Te lo mando por email.",
  openGraph: {
    title: "Camino a la Tarima — el programa por dentro",
    description: DOSSIER.promesa,
    type: "website",
  },
};

/**
 * La página del enlace de las historias de Instagram.
 *
 * Deliberadamente sin la navegación del sitio, igual que la de la masterclass:
 * viene de un enlace, tiene una sola cosa que hacer, y un menú sólo sirve para
 * que se vaya a otro sitio.
 */
export default function ProgramaPage() {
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
        <div className="container-app max-w-xl">
          <p className="text-xs tracking-[0.3em] uppercase text-blush-700 font-medium">
            Camino a la Tarima
          </p>
          <h1 className="font-heading text-4xl md:text-5xl text-charcoal font-light mt-4 leading-[1.08]">
            El programa,
            <br />
            <span className="italic text-blush-700">por dentro</span>.
          </h1>

          <p className="text-sm md:text-base text-charcoal-light mt-6 leading-relaxed">
            {DOSSIER.promesa}
          </p>

          <p className="text-sm text-charcoal-light mt-4 leading-relaxed">
            He puesto todo en un dossier de seis páginas. Déjame tu correo y te
            lo mando ahora mismo.
          </p>

          <ul className="space-y-2.5 mt-7 mb-9">
            {LO_QUE_LLEVA.map((linea) => (
              <li
                key={linea}
                className="flex items-start gap-2.5 text-sm text-charcoal-light"
              >
                <Check size={14} className="text-blush-500 mt-0.5 shrink-0" />
                {linea}
              </li>
            ))}
          </ul>

          <FormularioDossier />

          <div className="card-flat mt-8">
            <div className="flex flex-wrap gap-x-8 gap-y-3 justify-center text-center">
              <div>
                <p className="font-heading text-2xl font-bold text-charcoal">
                  {PROGRAMA.semanas}
                </p>
                <p className="text-xs text-charcoal-lighter mt-0.5">semanas</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-charcoal">
                  {String(PROGRAMA.horasDeDirecto).replace(".", ",")}
                </p>
                <p className="text-xs text-charcoal-lighter mt-0.5">
                  horas en directo
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-charcoal">
                  {PROGRAMA.plazasPorGrupo}
                </p>
                <p className="text-xs text-charcoal-lighter mt-0.5">
                  plazas por grupo
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-charcoal-lighter text-center mt-8 leading-relaxed">
            ¿Ya lo tienes claro y prefieres saltarte el dossier?{" "}
            <Link href="/solicitud" className="text-blush-700 underline">
              Rellena la ficha directamente
            </Link>
            .
          </p>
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
