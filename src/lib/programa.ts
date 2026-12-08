/**
 * Definición de Camino a la Tarima, el programa en directo de doce semanas.
 *
 * Lo consumen la página de solicitud, la validación del endpoint que la guarda,
 * los dos correos y el panel de admin. Las cohortes viven aquí y no en
 * `masterclass.ts` porque son del programa: la masterclass sólo las usa para
 * decir a qué grupo iría cada inscrita.
 */

export const PROGRAMA = {
  nombre: "Camino a la Tarima",
  promesa:
    "Doce semanas para subir a tarima sabiendo exactamente qué hacer con tu cuerpo, tu cara y tus pies desde que se enciende el foco hasta que sales del escenario.",
  plazasPorGrupo: 8,
  semanas: 12,
  horasDeDirecto: 16.5,
} as const;

/**
 * El único formato que se vende: grupo de ocho.
 *
 * Hubo una modalidad individual a 149 €/mes y 399 €, retirada en diciembre de
 * 2026. Ya no se ofrece en ningún sitio, pero sigue existiendo en solicitudes
 * guardadas antes de esa fecha: para pintar aquéllas está `MODALIDADES_TODAS`,
 * más abajo. Esta lista es la que manda en lo que se enseña y lo que se acepta.
 */
export const MODALIDADES = [
  {
    valor: "GRUPO",
    etiqueta: "Grupo",
    precioMes: 89,
    precioUnico: 249,
    resumen: "Grupo reducido de máximo 8 atletas",
    incluye: [
      "1 sesión grupal en directo de 75 min, los viernes",
      "Todas las sesiones grabadas, por si un viernes no puedes",
      "1 sesión individual de 30 min al mes",
      "Revisión de vídeo semanal de tu ensayo",
      "Diseño de tu rutina individual en la fase 2",
      "Simulacro de juzgamiento con hoja de puntuación",
      "Dossier de Posing y checklist del día de la competición",
      "Grupo de WhatsApp con tu cohorte",
    ],
  },
] as const;

/**
 * Sólo para leer lo ya guardado: el panel tiene que poder poner nombre a una
 * solicitud antigua con `modality: "INDIVIDUAL"`. No se usa para ofrecer nada
 * ni para validar lo que entra.
 */
export const MODALIDADES_TODAS = [
  ...MODALIDADES,
  { valor: "INDIVIDUAL", etiqueta: "Individual (retirada)" },
] as const;

/**
 * Cohortes abiertas. La asigna la fecha de competición de la atleta, no su
 * preferencia de horario: un grupo son doce semanas atadas a una temporada.
 */
export const COHORTES = {
  ENERO: {
    etiqueta: "Enero",
    arranca: "29 de enero",
    termina: "16 de abril",
    para: "compites entre abril y mayo",
    anunciada: true,
  },
  FEBRERO: {
    etiqueta: "Febrero",
    arranca: "26 de febrero",
    termina: "14 de mayo",
    para: "compites entre junio y julio",
    anunciada: false,
  },
} as const;

/**
 * Las que se enseñan de cara al público.
 *
 * El panel sigue viendo las dos: necesita poder clasificar por cohorte a quien
 * compite en junio aunque esa fecha no se haya anunciado todavía. Lo que no
 * puede es aparecer en `/solicitud` ni en el dossier antes de tiempo.
 */
export const COHORTES_ANUNCIADAS = Object.entries(COHORTES).filter(
  ([, c]) => c.anunciada
);

export type Cohorte = keyof typeof COHORTES;

/** Toma un valor de `CUANDO_COMPITES`. Devuelve null si no le toca cohorte. */
export function cohorteDe(competeWhen: string): Cohorte | null {
  if (competeWhen === "ABRIL_MAYO") return "ENERO";
  if (competeWhen === "JUNIO_JULIO") return "FEBRERO";
  return null;
}

/** Experiencia en tacón. Separa niveles mejor que preguntar por competiciones. */
export const EXPERIENCIA_TACON = [
  { valor: "NINGUNA", etiqueta: "Ninguna, empiezo de cero" },
  { valor: "POCA", etiqueta: "Poca: me cuesta andar con ellos" },
  { valor: "MEDIA", etiqueta: "Me defiendo" },
  { valor: "MUCHA", etiqueta: "Mucha, voy cómoda" },
] as const;

/** Franjas en las que puede estar en una videollamada. Selección múltiple. */
export const FRANJAS = [
  { valor: "MANANA", etiqueta: "Mañanas" },
  { valor: "MEDIODIA", etiqueta: "Mediodía" },
  { valor: "TARDE", etiqueta: "Tardes" },
  { valor: "NOCHE", etiqueta: "A partir de las 20:00" },
  { valor: "FINDE", etiqueta: "Fines de semana" },
] as const;

/**
 * Estados de una solicitud. Es el embudo de la llamada de valoración, y el
 * orden es el que sigue de verdad: entra, se le escribe, se habla, se decide.
 */
export const ESTADOS_SOLICITUD = [
  { valor: "NUEVA", etiqueta: "Nueva" },
  { valor: "CONTACTADA", etiqueta: "Contactada" },
  { valor: "LLAMADA", etiqueta: "Llamada hecha" },
  { valor: "ADMITIDA", etiqueta: "Admitida" },
  { valor: "PAGADA", etiqueta: "Pagada" },
  { valor: "DESCARTADA", etiqueta: "Descartada" },
] as const;

/**
 * Carpeta dentro del bucket privado que ya existe para las encuestas.
 *
 * Se reutiliza ese bucket a propósito: ya está creado, ya es privado y ya tiene
 * las políticas puestas. Si algún día conviene separarlos, es cambiar esta
 * constante y mover los archivos.
 */
export const CARPETA_SOLICITUDES = "solicitudes";

/** Busca la etiqueta visible de un valor guardado. */
export function etiquetaDe(
  lista: readonly { valor: string; etiqueta: string }[],
  valor: string | null | undefined
): string {
  if (!valor) return "—";
  return lista.find((o) => o.valor === valor)?.etiqueta ?? valor;
}
