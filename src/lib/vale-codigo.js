/**
 * El código del vale regalo, derivado del pago.
 *
 * Está en JavaScript y no en TypeScript a propósito: lo usan los dos lados.
 * La página `/vale` lo importa para enseñarle el código a quien acaba de pagar,
 * y `scripts/vale.js` lo usa para que el PDF que se manda después lleve ese
 * mismo código. Si hubiera dos implementaciones acabarían dando códigos
 * distintos para la misma compra, que es el peor fallo posible aquí: la alumna
 * llega con un código que no está en el registro.
 *
 * Se deriva de la sesión de Stripe en vez de sortearse para no necesitar base
 * de datos: la misma compra da siempre el mismo código, se recargue la página
 * las veces que se recargue.
 */

const crypto = require("crypto");

/**
 * Sin I, O, 0 ni 1: alguien lo va a copiar a mano desde el móvil y no quiero
 * discusiones sobre si eso era un uno o una ele. Son 32 letras, y 256 es
 * múltiplo de 32, así que el resto no favorece a ninguna.
 */
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Sal fija: que el código no se pueda adivinar sabiendo el id de la sesión. */
const SAL = "the-heels-vale-regalo-v1";

/**
 * Devuelve el código de un pago. Determinista: la misma sesión, el mismo
 * código, hoy y dentro de tres meses.
 */
function codigoDeSesion(idSesion) {
  const resumen = crypto
    .createHash("sha256")
    .update(SAL + ":" + String(idSesion))
    .digest();

  let letras = "";
  for (let i = 0; i < 5; i++) letras += LETRAS[resumen[i] % LETRAS.length];
  return "HEELS-" + letras;
}

module.exports = { codigoDeSesion, LETRAS };
