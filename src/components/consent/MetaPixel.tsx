"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  META_PIXEL_ID,
  EVENTO_CONSENTIMIENTO,
  leerConsentimiento,
  guardarConsentimiento,
  type Consentimiento,
} from "@/lib/meta-pixel";

/**
 * El banner de cookies y el cargador del píxel de Meta, juntos.
 *
 * - Sin NEXT_PUBLIC_META_PIXEL_ID no se pinta nada: no hay cookies de terceros
 *   que pedir.
 * - Mientras no hay decisión se enseña el banner, con «Aceptar» y «Rechazar»
 *   al mismo peso visual.
 * - El script de connect.facebook.net sólo entra en la página después de
 *   aceptar. Al rechazar no se carga nada.
 */
export default function MetaPixel() {
  const [decision, setDecision] = useState<Consentimiento | "cargando">("cargando");
  const pathname = usePathname();
  const primeraRuta = useRef(true);

  useEffect(() => {
    setDecision(leerConsentimiento());
    const alCambiar = () => setDecision(leerConsentimiento());
    window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar);
  }, []);

  // El snippet ya manda el PageView de la primera página; en las navegaciones
  // del lado del cliente hay que mandarlo a mano.
  useEffect(() => {
    if (primeraRuta.current) {
      primeraRuta.current = false;
      return;
    }
    if (decision !== "aceptadas") return;
    const fbq = (window as any).fbq;
    if (typeof fbq === "function") fbq("track", "PageView");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!META_PIXEL_ID || decision === "cargando") return null;

  if (decision === "aceptadas") {
    return (
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', ${JSON.stringify(META_PIXEL_ID)});
fbq('track', 'PageView');`}
      </Script>
    );
  }

  if (decision === "rechazadas") return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-4 bottom-4 z-[210] mx-auto max-w-xl rounded-2xl border border-blush-200 bg-white p-5 shadow-elegant print:hidden"
    >
      <p className="font-heading text-xl text-charcoal">Cookies</p>
      <p className="mt-2 text-sm leading-relaxed text-charcoal-light">
        Uso cookies de Meta (Facebook e Instagram) para saber qué anuncios
        funcionan. Sólo se activan si las aceptas, y la web funciona igual si
        las rechazas.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => guardarConsentimiento("rechazadas")}
          className="rounded-full border border-blush-300 bg-blush-100 px-4 py-2.5 text-sm font-medium uppercase tracking-wider text-charcoal transition-colors hover:bg-blush-200"
        >
          Rechazar
        </button>
        <button
          type="button"
          onClick={() => guardarConsentimiento("aceptadas")}
          className="rounded-full border border-blush-300 bg-blush-100 px-4 py-2.5 text-sm font-medium uppercase tracking-wider text-charcoal transition-colors hover:bg-blush-200"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
