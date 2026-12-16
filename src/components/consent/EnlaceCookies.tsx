"use client";

import { useRouter } from "next/navigation";
import { META_PIXEL_ID, reabrirAvisoCookies } from "@/lib/meta-pixel";

/**
 * El «Cookies» de los pies de página: vuelve a sacar el banner para cambiar
 * la decisión. Sin píxel configurado no hay banner que sacar, así que lleva a
 * la política.
 */
export default function EnlaceCookies({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (META_PIXEL_ID) reabrirAvisoCookies();
        else router.push("/cookies");
      }}
      className={className}
    >
      Cookies
    </button>
  );
}
