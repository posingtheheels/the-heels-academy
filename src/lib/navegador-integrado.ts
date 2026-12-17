/**
 * ¿Se ha abierto la web dentro de Instagram, Facebook o TikTok?
 *
 * Mucha compradora llega desde una historia o un anuncio, y esas apps abren
 * los enlaces en su propio navegador. Ahí `window.print()` no hace nada y las
 * descargas no llegan a ningún sitio: pulsa "guardar en PDF" y no pasa nada.
 * Saberlo en el servidor deja pintar el aviso desde el primer render.
 */

export type NavegadorIntegrado = {
  app: "Instagram" | "Facebook" | "TikTok";
  android: boolean;
};

export function navegadorIntegrado(ua: string | null | undefined): NavegadorIntegrado | null {
  if (!ua) return null;
  const android = /Android/i.test(ua);
  // Instagram primero: su navegador también lleva marcas de Facebook.
  if (/Instagram/i.test(ua)) return { app: "Instagram", android };
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A|MessengerForiOS/i.test(ua)) return { app: "Facebook", android };
  if (/TikTok|musical_ly|BytedanceWebview|trill_/i.test(ua)) return { app: "TikTok", android };
  return null;
}
