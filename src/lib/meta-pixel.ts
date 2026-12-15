/**
 * El píxel de Meta, detrás del consentimiento de cookies.
 *
 * La web es española: por la LSSI y el RGPD el píxel no se carga ni se le
 * manda nada hasta que la visitante acepta en el banner. La decisión vive en
 * localStorage, siempre dentro de try/catch: en una ventana privada o con los
 * datos bloqueados el acceso lanza, y entonces se trata como "sin decidir".
 *
 * El ID va en NEXT_PUBLIC_META_PIXEL_ID (se configura en Vercel, nunca en el
 * código: el repositorio es público). Sin la variable no hay píxel ni banner.
 *
 * Nunca se mandan datos personales (correo, nombre, teléfono) en los
 * parámetros de los eventos.
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

const CLAVE = "th-cookies";
/** Se lanza en window cuando cambia la decisión, para que el cargador reaccione. */
export const EVENTO_CONSENTIMIENTO = "th-consentimiento";

export type Consentimiento = "aceptadas" | "rechazadas" | null;

export function leerConsentimiento(): Consentimiento {
  try {
    const v = window.localStorage.getItem(CLAVE);
    return v === "aceptadas" || v === "rechazadas" ? v : null;
  } catch {
    return null;
  }
}

export function guardarConsentimiento(valor: "aceptadas" | "rechazadas") {
  try {
    window.localStorage.setItem(CLAVE, valor);
  } catch {
    // Sin almacenamiento la decisión dura lo que dure la página.
  }
  window.dispatchEvent(new CustomEvent(EVENTO_CONSENTIMIENTO, { detail: valor }));
}

type ParametrosMeta = {
  value?: number;
  currency?: string;
  content_name?: string;
};

/**
 * Lanza un evento estándar del píxel si hay ID y consentimiento. Si no, no
 * hace nada. `fbq` existe en cuanto el script del píxel se ha inyectado (es
 * una cola), así que no hace falta esperar a que termine de descargarse.
 */
export function eventoMeta(
  nombre: "Lead" | "CompleteRegistration" | "Purchase",
  parametros?: ParametrosMeta,
  eventID?: string
) {
  if (typeof window === "undefined" || !META_PIXEL_ID) return;
  if (leerConsentimiento() !== "aceptadas") return;
  const fbq = (window as any).fbq;
  if (typeof fbq !== "function") return;
  try {
    if (eventID) fbq("track", nombre, parametros || {}, { eventID });
    else fbq("track", nombre, parametros || {});
  } catch {
    // Medir nunca puede romper un formulario.
  }
}
