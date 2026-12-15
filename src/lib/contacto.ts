/**
 * Por dónde te pueden escribir.
 *
 * El correo es fijo. El WhatsApp va en variable de entorno y no en el código
 * porque este repositorio es público: el número acaba siendo visible en la web
 * igualmente, pero una cosa es estar en una página y otra estar en GitHub, que
 * es de donde los rascadores sacan las listas.
 *
 * Mientras no esté puesta, el botón de WhatsApp sencillamente no aparece. Es el
 * mismo criterio que con los enlaces de pago: antes no enseñar algo que
 * enseñarlo roto.
 */

export const CONTACTO = {
  /** El que ella lee. soporte@ es solo el remitente desde el que sale el correo. */
  email: "posingtheheels@gmail.com",
  /** Sólo dígitos y con prefijo de país, como lo quiere wa.me. Ej.: 34600111222 */
  whatsapp: process.env.WHATSAPP_CONTACTO?.replace(/\D/g, "") || "",
};

/**
 * El número tal y como se lee: +34 604 549 318.
 *
 * En pantalla hay botón y da igual, pero en el vale impreso "o por WhatsApp"
 * sin número no sirve de nada: nadie puede pulsar un papel.
 */
export const WHATSAPP_LEGIBLE = CONTACTO.whatsapp
  ? "+" +
    CONTACTO.whatsapp.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")
  : "";

/** El enlace de WhatsApp con el mensaje ya escrito. Vacío si no hay número. */
export function enlaceWhatsapp(mensaje: string): string {
  if (!CONTACTO.whatsapp) return "";
  return `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
