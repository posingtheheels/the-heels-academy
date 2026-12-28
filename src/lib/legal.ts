/**
 * Los datos del titular de la web, los que piden la LSSI y el RGPD.
 *
 * Van en variables de entorno por el mismo criterio que el WhatsApp: el
 * repositorio es público. En la web se ven igual, pero no quedan para siempre
 * en el historial de git. Se leen al compilar: si cambian, hay que volver a
 * desplegar.
 *
 * Mientras falte alguno, la página sale sin esa línea.
 */
export const LEGAL = {
  nombre: process.env.LEGAL_NOMBRE?.trim() || "Alejandra Sanchis",
  nif: process.env.LEGAL_NIF?.trim() || "",
  domicilio: process.env.LEGAL_DOMICILIO?.trim() || "",
};
