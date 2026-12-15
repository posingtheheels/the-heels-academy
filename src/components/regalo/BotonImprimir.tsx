"use client";

/**
 * Imprimir el vale.
 *
 * Es cliente por una sola línea, pero vale la pena: hay quien lo quiere en
 * papel para meterlo en un sobre, y decirle "usa Ctrl+P" en una página que
 * acaba de costarle 90 € queda pobre.
 */
export default function BotonImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary">
      Imprimir o guardar en PDF
    </button>
  );
}
