import Link from "next/link";
import EnlaceCookies from "./EnlaceCookies";

/** Los dos enlaces legales de los pies de página. */
export default function PieLegal({ className }: { className?: string }) {
  return (
    <>
      <Link href="/privacidad" className={className}>
        Aviso legal y privacidad
      </Link>
      <span aria-hidden className="mx-2">
        ·
      </span>
      <EnlaceCookies className={className} />
    </>
  );
}
