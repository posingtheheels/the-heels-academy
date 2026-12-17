"use client";

import { useRef, useState } from "react";

/**
 * El aviso de arriba del vale cuando se ha abierto dentro de Instagram,
 * Facebook o TikTok.
 *
 * Pasó de verdad: una compradora pulsó "guardar en PDF" desde Instagram, no se
 * abrió nada y tuvo que pedirlo por WhatsApp. Esos navegadores no imprimen ni
 * descargan, así que se le dan dos salidas: copiar el enlace para abrirlo en
 * Safari o Chrome (sigue valiendo, el código sale del pago) o hacer una captura
 * del vale, que ya está entero en pantalla.
 */
export default function AvisoNavegadorIntegrado({
  app,
  android,
}: {
  app: string;
  android: boolean;
}) {
  const [copiado, setCopiado] = useState<"si" | "no" | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const navegador = android ? "Chrome" : "Safari";
  const menu = android ? "⋮" : "···";

  async function copiar() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado("si");
      return;
    } catch {}
    // Algunos de estos navegadores no dejan usar el portapapeles moderno.
    try {
      const el = campo.current;
      if (el) {
        el.value = url;
        el.select();
        if (document.execCommand("copy")) {
          setCopiado("si");
          return;
        }
      }
    } catch {}
    // Último recurso: el enlace a la vista, seleccionado, para copiarlo a mano.
    setCopiado("no");
    setTimeout(() => campo.current?.select(), 0);
  }

  return (
    <div
      role="alert"
      className="mb-7 rounded-2xl border border-blush-200 bg-white px-5 py-5 text-left shadow-sm print:hidden"
    >
      <p className="font-heading text-lg text-charcoal leading-snug">
        Estás en el navegador de {app}: ábrelo en Safari o Chrome para
        descargar el vale.
      </p>
      <p className="text-sm text-charcoal-light mt-2 leading-relaxed">
        Desde aquí no se puede guardar en PDF. Toca{" "}
        <strong className="text-charcoal whitespace-nowrap">{menu}</strong>{" "}
        arriba a la derecha →{" "}
        <strong className="text-charcoal">Abrir en el navegador</strong>. O copia
        el enlace y pégalo en {navegador}: el vale sigue ahí.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={copiar} className="btn-primary">
          {copiado === "si" ? "Enlace copiado" : "Copiar el enlace"}
        </button>
        <button
          type="button"
          onClick={() =>
            document.getElementById("vale")?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className="btn-secondary"
        >
          Prefiero una captura
        </button>
      </div>

      <input
        ref={campo}
        readOnly
        aria-label="Enlace de esta página"
        className={
          copiado === "no"
            ? "mt-4 w-full rounded-lg border border-blush-100 bg-blush-50 px-3 py-2 text-xs text-charcoal"
            : "sr-only"
        }
        defaultValue=""
      />
      {copiado === "no" && (
        <p className="text-xs text-charcoal-lighter mt-2">
          No me deja copiarlo sola: mantén pulsado el enlace de arriba y copia.
        </p>
      )}

      <p className="text-xs text-charcoal-lighter mt-4 leading-relaxed">
        ¿Con prisa? Una captura de pantalla del vale sirve igual: lleva su nombre,
        tu mensaje y el código.
      </p>
    </div>
  );
}
