import { Resend } from "resend";
import { CONTACTO } from "./contacto";

export const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Manda un correo y deja constancia si Resend lo rechaza.
 *
 * `resend.emails.send` NO lanza excepción cuando la API devuelve un error:
 * resuelve con `{ data, error }`. El código llamaba a `send` sin mirar nada,
 * así que una clave caducada, un dominio sin verificar o un destinatario en la
 * lista de supresión se veían exactamente igual que un envío correcto. En
 * diciembre de 2026 eso tuvo consecuencias: se revocó la clave y la web estuvo
 * días diciendo "te lo acabo de mandar" sin mandar nada, sin un solo error en
 * los registros.
 *
 * Devuelve si salió o no, y NO lanza: muchos de estos envíos son secundarios
 * —avisos a la academia, notificaciones— y tirar la petición entera porque
 * falle un correo sería peor que el fallo. Quien necesite saberlo, mira lo que
 * devuelve; quien no, al menos deja el error escrito en los registros.
 */
export async function enviarCorreo(
  opciones: Parameters<typeof resend.emails.send>[0]
): Promise<boolean> {
  const asunto = (opciones as { subject?: string })?.subject ?? "(sin asunto)";

  /*
   * Las respuestas, al correo que de verdad se lee.
   *
   * Todo sale desde soporte@posingtheheels.com, pero el dominio no tiene
   * registros MX: no recibe correo. Varios de estos mensajes dicen
   * "respóndeme a este correo", así que sin esto las respuestas rebotan.
   * Quien llama puede poner el suyo y manda el suyo: el aviso del dossier
   * pone el de la alumna para poder contestarle directamente.
   */
  const conRespuesta = { replyTo: CONTACTO.email, ...opciones };

  try {
    const { error } = await resend.emails.send(conRespuesta);
    if (error) {
      console.error(`Resend rechazó «${asunto}»: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`No se pudo mandar «${asunto}»:`, e);
    return false;
  }
}
