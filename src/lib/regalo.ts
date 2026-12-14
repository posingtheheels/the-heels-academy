/**
 * La campaña de regalo de navidad.
 *
 * El catálogo vive en `regalo-referencias.json` porque lo comparte con
 * `scripts/vale.js`, que genera el vale en PDF: así no hay dos listas de
 * precios que se puedan contradecir. Aquí sólo se le enganchan los enlaces de
 * pago, que son secretos de entorno y no pueden ir en un JSON del repositorio.
 *
 * Por qué enlaces de pago y no el checkout de siempre: `/api/checkout` exige
 * sesión y acredita el bono a quien paga. En un regalo el que paga no es la
 * alumna —es su pareja, su madre o una amiga— y no se va a crear una cuenta
 * para regalar. Los enlaces de pago cobran sin cuenta, y el alta la hace
 * Alejandra desde el panel cuando la alumna canjea su código.
 */

import catalogo from "./regalo-referencias.json";

/**
 * Los enlaces de pago de Stripe, uno por referencia.
 *
 * Se crean a mano en el panel de Stripe (Pagos → Enlaces de pago), cada uno con
 * dos campos personalizados: «Para quién es» y «Tu mensaje». Se pegan en estas
 * variables de entorno, en `.env` y en Vercel. Van sin `NEXT_PUBLIC_` a
 * proposito: `/regalo` es un componente de servidor y no hace falta mandarlas
 * al navegador, igual que `MASTERCLASS_OFERTA_URL`.
 *
 * Mientras falte alguno, esa tarjeta se enseña sin botón y con un aviso, en vez
 * de llevar a un enlace roto.
 */
const ENLACES: Record<string, string | undefined> = {
  clase: process.env.PAGO_REGALO_CLASE,
  bono5: process.env.PAGO_REGALO_BONO5,
  programa: process.env.PAGO_REGALO_PROGRAMA,
};

export type Referencia = (typeof catalogo.referencias)[number] & {
  enlace?: string;
};

export const REFERENCIAS: Referencia[] = catalogo.referencias.map((r) => ({
  ...r,
  enlace: ENLACES[r.id],
}));

/**
 * Hasta cuándo se puede canjear.
 *
 * Cubre entera la ventana de preparación y fuerza el canje antes de que se abra
 * la temporada. Los bonos normales de The Heels no caducan; éste sí, y por eso
 * es una referencia aparte.
 */
export const CADUCIDAD = catalogo.caducidad;

/**
 * Momentos en los que quien regala puede dar el vale.
 *
 * No son horas de envío: el PDF se le manda a quien lo compra en cuanto está,
 * y lo entrega él. El enlace de pago sólo recoge el nombre y el mensaje, y
 * programar envíos obligaría a estar pendiente del correo a medianoche el 24.
 */
export const MOMENTOS_DE_ENTREGA = [
  "Ahora mismo",
  "En Nochebuena",
  "La mañana de Reyes",
] as const;

export const PASOS = [
  {
    titulo: "Eliges el regalo",
    texto: "Pagas con tarjeta. No hace falta crear ninguna cuenta.",
  },
  {
    titulo: "Me dices para quién es",
    texto:
      "Su nombre y el mensaje que quieras escribirle, en el propio formulario de pago.",
  },
  {
    titulo: "Te mando el vale",
    texto:
      "Un PDF con su nombre y tu mensaje, listo para enviárselo o para imprimirlo. Tú eliges cuándo le llega.",
  },
];

/** Si no hay ni un enlace configurado, la página lo dice en vez de callárselo. */
export const hayEnlaces = REFERENCIAS.some((r) => Boolean(r.enlace));
