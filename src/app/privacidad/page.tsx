import type { Metadata } from "next";
import Link from "next/link";
import PieLegal from "@/components/consent/PieLegal";
import { CONTACTO } from "@/lib/contacto";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Aviso legal y privacidad | The Heels",
  description:
    "Quién está detrás de posingtheheels.com, qué datos recoge, para qué los usa, cuánto tiempo los guarda y cómo pedir que se borren.",
};

/** Una fila por sitio donde se recogen datos. Si se añade un formulario, va aquí. */
const USOS = [
  {
    donde: "Masterclass y dossier",
    datos:
      "Nombre, email, teléfono si lo dejas, categoría, federación y cuándo compites",
    para: "Mandarte lo que has pedido y los correos de The Heels sobre posing",
    base: "Tu consentimiento",
    tiempo: "Hasta que te des de baja",
  },
  {
    donde: "Ficha del programa",
    datos:
      "Contacto, edad, competición, objetivos, disponibilidad y, si quieres, lesiones y vídeos",
    para: "Preparar la llamada y ver si el programa te encaja",
    base: "Tu solicitud. Para las lesiones, tu consentimiento expreso",
    tiempo: "12 meses si no entras en el programa",
  },
  {
    donde: "Cuenta de alumna",
    datos:
      "Contacto, contraseña cifrada, categoría, bonos, reservas y notas y fotos de tu evolución",
    para: "Darte las clases, seguir tu avance y avisarte de otras clases mías",
    base: "El contrato de tus clases. Para los avisos, mi interés legítimo en informar a mis alumnas",
    tiempo: "Mientras tengas la cuenta",
  },
  {
    donde: "Compras y vales",
    datos: "Nombre, email, importe y, en un regalo, para quién es y tu mensaje",
    para: "Cobrar, entregar lo comprado y llevar la contabilidad",
    base: "El contrato y mis obligaciones fiscales",
    tiempo: "El plazo que marca la ley, 6 años con carácter general",
  },
  {
    donde: "Cuestionario de alumnas",
    datos: "Tus respuestas y, si los subes, fotos y vídeo",
    para: "Mejorar las clases y, solo si lo autorizas, publicar tu testimonio",
    base: "Tu consentimiento",
    tiempo: "Hasta que pidas que lo borre",
  },
  {
    donde: "Contacto, email y WhatsApp",
    datos: "Nombre, contacto y lo que me cuentes",
    para: "Contestarte",
    base: "Tu petición",
    tiempo: "12 meses desde la última conversación",
  },
];

const PROVEEDORES = [
  ["Vercel", "aloja la web"],
  ["Supabase", "guarda la base de datos, las fotos y los vídeos, en Irlanda"],
  ["Stripe", "cobra los pagos; yo no veo ni guardo tu tarjeta"],
  ["Resend", "envía los correos"],
  ["Google", "correo, calendario de clases y tipos de letra de la web"],
  [
    "OpenAI",
    "hace funcionar el asistente del área de alumnas: si lo usas, recibe tu nombre, tus bonos y reservas, tus últimas notas de evolución y lo que escribas",
  ],
  ["WhatsApp", "si hablamos por ahí"],
  ["Meta", "mide los anuncios, solo si aceptas las cookies"],
];

const TEXTO =
  "space-y-4 text-sm md:text-base text-charcoal-light mt-4 leading-relaxed";
const TITULO = "font-heading text-2xl text-charcoal mt-12";
const ENLACE = "text-blush-700 underline";

function Correo() {
  return (
    <a href={`mailto:${CONTACTO.email}`} className={ENLACE}>
      {CONTACTO.email}
    </a>
  );
}

export default function PrivacidadPage() {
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
            Aviso legal y privacidad
          </p>
          <h1 className="font-heading text-4xl md:text-5xl text-charcoal font-light mt-4 leading-[1.08]">
            Qué hago con <span className="italic text-blush-700">tus datos</span>.
          </h1>
          <p className="text-sm md:text-base text-charcoal-light mt-8 leading-relaxed">
            Los uso para darte lo que me pides y para nada que no esté en esta
            página. No los vendo. Si quieres verlos o que los borre, me escribes
            y ya está.
          </p>

          <h2 className={TITULO}>Quién está detrás de esta web</h2>
          <div className={TEXTO}>
            <p>
              posingtheheels.com es de {LEGAL.nombre} (The Heels · Posing
              Academy), que es también la responsable de tus datos.
            </p>
            <ul className="space-y-1">
              {LEGAL.nif && <li>NIF: {LEGAL.nif}</li>}
              {LEGAL.domicilio && <li>Domicilio: {LEGAL.domicilio}</li>}
              <li>
                Email: <Correo />
              </li>
            </ul>
          </div>

          <h2 className={TITULO}>Qué recojo y para qué</h2>
          <div className="mt-6 space-y-4">
            {USOS.map((u) => (
              <div key={u.donde} className="bg-white border border-blush-100 rounded-2xl p-5">
                <h3 className="font-medium text-charcoal">{u.donde}</h3>
                <dl className="mt-3 space-y-2 text-sm text-charcoal-light leading-relaxed">
                  {[
                    ["Qué", u.datos],
                    ["Para qué", u.para],
                    ["Por qué puedo", u.base],
                    ["Cuánto tiempo", u.tiempo],
                  ].map(([titulo, valor]) => (
                    <div key={titulo} className="sm:grid sm:grid-cols-[8rem_1fr] sm:gap-3">
                      <dt className="text-charcoal font-medium sm:font-normal">{titulo}</dt>
                      <dd>{valor}.</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <div className={TEXTO}>
            <p>
              En cada formulario, lo obligatorio es lo mínimo para poder
              contestarte. Lo demás lo decides tú. Si llegas desde un anuncio o
              un enlace mío, guardo también de qué campaña vienes.
            </p>
          </div>

          <h2 className={TITULO}>Tus vídeos, tus fotos y tus lesiones</h2>
          <div className={TEXTO}>
            <p>
              Los vídeos y las fotos que subes en la ficha o en el cuestionario
              van a un almacén privado, sin enlace público. No se publica nada
              tuyo sin tu permiso para eso en concreto, y puedes retirarlo cuando
              quieras.
            </p>
            <p>
              Lo que me cuentas de una lesión es un dato de salud. Es voluntario
              y solo lo uso para adaptar cómo trabajamos.
            </p>
            <p>
              En la masterclass, si enciendes la cámara, puedes salir en la
              grabación que ven las demás inscritas. Por eso te pido permiso
              aparte.
            </p>
          </div>

          <h2 className={TITULO}>Quién más los trata</h2>
          <div className={TEXTO}>
            <p>Uso estas empresas para que la academia funcione:</p>
            <ul className="space-y-2">
              {PROVEEDORES.map(([nombre, que]) => (
                <li key={nombre}>
                  <strong className="text-charcoal font-medium">{nombre}</strong>:{" "}
                  {que}.
                </li>
              ))}
            </ul>
            <p>
              Algunas están en Estados Unidos o pueden tratar datos allí. En ese
              caso se aplican las garantías que prevé la ley europea: el Marco de
              Privacidad de Datos entre la UE y Estados Unidos o las cláusulas
              contractuales tipo. Aparte de ellas, solo doy datos si una ley me
              obliga.
            </p>
          </div>

          <h2 className={TITULO}>Tus derechos</h2>
          <div className={TEXTO}>
            <p>
              Puedes pedirme ver tus datos, corregirlos, borrarlos, llevártelos,
              limitar su uso u oponerte a él. También retirar un permiso que me
              hayas dado, sin que afecte a lo anterior. Escríbeme a <Correo /> y
              te contesto en un mes como máximo.
            </p>
            <p>
              Para dejar de recibir mis correos, responde a cualquiera de ellos
              diciéndomelo.
            </p>
            <p>
              Si crees que no lo he hecho bien, puedes reclamar ante la{" "}
              <a
                href="https://www.aepd.es"
                target="_blank"
                rel="noopener noreferrer"
                className={ENLACE}
              >
                Agencia Española de Protección de Datos
              </a>
              .
            </p>
          </div>

          <h2 className={TITULO}>Si eres menor</h2>
          <div className={TEXTO}>
            <p>
              Con menos de 14 años no puedes usar los formularios. Si tienes
              entre 14 y 17, no subas fotos ni vídeos: que me escriba antes tu
              madre, tu padre o quien te tutele.
            </p>
          </div>

          <h2 className={TITULO}>Sobre el uso de la web</h2>
          <div className={TEXTO}>
            <p>
              Los textos, las fotos, los vídeos y los descargables son de The
              Heels o se usan con permiso. Puedes usarlos para entrenar tú, pero
              no copiarlos, venderlos ni publicarlos como tuyos.
            </p>
            <p>
              Lo que enseño es posing y presentación en tarima. No sustituye a un
              médico, a un fisioterapeuta ni a tu preparador, y no garantiza
              resultados en competición.
            </p>
            <p>
              Las cookies se explican en la{" "}
              <Link href="/cookies" className={ENLACE}>
                política de cookies
              </Link>
              .
            </p>
          </div>

          <p className="text-xs text-charcoal-lighter mt-10">
            Última actualización: diciembre de 2026.
          </p>
        </div>
      </section>

      <footer className="py-10 text-center border-t border-blush-100 text-xs text-charcoal-lighter">
        <PieLegal className="hover:text-blush-700 transition-colors" />
      </footer>
    </main>
  );
}
