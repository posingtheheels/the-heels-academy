/**
 * La captura de correos del dossier del programa.
 *
 * Es la página a la que apunta el enlace de las historias de Instagram: deja su
 * correo y le llega el dossier de Camino a la Tarima.
 *
 * Se apoya en la tabla `Lead`, que ya existe, en vez de crear una nueva. El
 * campo `edition` es justo lo que separa listas —está puesto para no mezclar
 * dos ediciones de la masterclass— así que aquí se usa con su propia etiqueta:
 * la lista del dossier no ensucia la de la masterclass, la misma persona puede
 * estar en las dos, y no hace falta tocar el esquema ni migrar nada.
 */

/**
 * El dominio con el que se arman los enlaces de los correos.
 *
 * NO se saca de la peticion: en Vercel, `new URL(req.url).origin` devuelve a
 * menudo la URL interna del despliegue (algo.vercel.app), que esta protegida.
 * El enlace abria en un ordenador con sesion de Vercel y fallaba en el movil,
 * que es justo el sintoma que daba. Tampoco de NEXTAUTH_URL, que en local vale
 * localhost. Canonico y punto.
 */
export const SITIO =
  process.env.SITIO_URL?.replace(/\/$/, "") || "https://www.posingtheheels.com";

export const DOSSIER = {
  /** La "edición" con la que se marca esta lista en la tabla Lead. */
  lista: "dossier-camino-a-la-tarima",

  /** Dónde vive el PDF. Es público: no hace falta cuenta para abrirlo. */
  pdf: "/programa/camino-a-la-tarima.pdf",

  /**
   * Versión del PDF: el md5 del archivo, corto.
   *
   * Lo escribe `scripts/imprimir-doc.js` cada vez que imprime el dossier, así
   * que no hay que acordarse de subirlo a mano. Va en el enlace como `?v=`
   * porque la PWA precachea el PDF: sin esto, quien ya lo había abierto seguía
   * viendo la versión vieja después de corregir el documento.
   */
  version: "947ce4a801ef",

  titulo: "El programa, por dentro",
  promesa:
    "Doce semanas para subir a tarima sabiendo exactamente qué hacer con tu cuerpo, tu cara y tus pies desde que se enciende el foco hasta que sales del escenario.",
} as const;

/**
 * El enlace al dossier, con su versión. Es el que hay que usar siempre: en el
 * correo, en la página y en cualquier sitio donde se enlace el PDF.
 */
export const ENLACE_DOSSIER = `${DOSSIER.pdf}?v=${DOSSIER.version}`;

/** Lo que lleva el dossier, para enseñarlo antes de pedir el correo. */
export const LO_QUE_LLEVA = [
  "Los nueve apartados con los que te puntúa un juez",
  "Las doce semanas, fase por fase",
  "Qué incluye, qué no es y cuánto cuesta",
  "Las nueve preguntas que más me hacéis",
];

/**
 * El canal por defecto cuando nadie lo dice.
 *
 * La página lee `?utm_source=` para poder distinguir las historias de un enlace
 * en la bio o de un mensaje directo, pero si el enlace llega pelado conviene
 * que al menos quede registrado de dónde salió la campaña.
 */
export const CANAL_POR_DEFECTO = {
  utmSource: "instagram",
  utmMedium: "historias",
  utmCampaign: "dossier-programa",
} as const;
