"use client";

import { useEffect } from "react";
import { EVENTO_CONSENTIMIENTO, eventoMeta, leerConsentimiento } from "@/lib/meta-pixel";

/**
 * El Purchase del vale, una sola vez por compra.
 *
 * /vale se puede recargar o volver a abrir desde el historial: se marca en
 * localStorage qué compras ya se han contado, y además se manda el código como
 * eventID para que Meta deduplique si aun así llegara dos veces.
 *
 * Si la visitante acepta las cookies estando ya en esta página, se cuenta en
 * ese momento. Sólo importe y moneda: nada de quién compra ni para quién.
 */
export default function CompraMeta({ valor, codigo }: { valor: number; codigo: string }) {
  useEffect(() => {
    const clave = `th-purchase-${codigo}`;

    const contar = () => {
      if (leerConsentimiento() !== "aceptadas") return;
      try {
        if (window.localStorage.getItem(clave)) return;
      } catch {}
      // El script del píxel se inyecta en el mismo ciclo que el aceptar: se
      // espera un instante a que fbq exista.
      setTimeout(() => {
        if (typeof (window as any).fbq !== "function") return;
        eventoMeta("Purchase", { value: valor, currency: "EUR" }, codigo);
        try {
          window.localStorage.setItem(clave, "1");
        } catch {}
      }, 500);
    };

    contar();
    window.addEventListener(EVENTO_CONSENTIMIENTO, contar);
    return () => window.removeEventListener(EVENTO_CONSENTIMIENTO, contar);
  }, [valor, codigo]);

  return null;
}
