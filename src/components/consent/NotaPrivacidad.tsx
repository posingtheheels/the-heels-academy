import Link from "next/link";

/**
 * La primera capa de información del RGPD: quién, para qué y dónde está el
 * resto. Va junto al botón de cada formulario que recoge datos. Se abre en otra
 * pestaña para no perder lo que ya se haya escrito.
 */
export default function NotaPrivacidad({ para }: { para: string }) {
  return (
    <p className="text-xs text-charcoal-lighter text-center leading-relaxed">
      Alejandra Sanchis usará tus datos para {para}. Puedes verlos, corregirlos o
      pedir que se borren.{" "}
      <Link
        href="/privacidad"
        target="_blank"
        className="text-blush-700 underline"
      >
        Política de privacidad
      </Link>
    </p>
  );
}
