"use client";

import NotaPrivacidad from "@/components/consent/NotaPrivacidad";
import { useEffect, useState } from "react";
import { CheckCircle, Send } from "lucide-react";
import { CUANDO_COMPITES } from "@/lib/masterclass";
import { CANAL_POR_DEFECTO, ENLACE_DOSSIER } from "@/lib/dossier";
import { eventoMeta } from "@/lib/meta-pixel";

type Estado = "idle" | "enviando" | "enviado";

/**
 * Tres campos y un consentimiento. Nada más.
 *
 * Viene de un enlace de historias: cada campo de más es gente que se cae por el
 * camino. «Cuándo compites» se queda porque es el campo que parte el embudo
 * entero y cuesta un toque; federación y categoría no, que eso ya se pregunta
 * en la ficha de solicitud si llega a ese punto.
 */
export default function FormularioDossier() {
  const [datos, setDatos] = useState({ name: "", email: "", competeWhen: "" });
  const [consent, setConsent] = useState(false);
  const [estado, setEstado] = useState<Estado>("idle");
  const [error, setError] = useState<string | null>(null);
  const [canal, setCanal] = useState<Record<string, string>>({});

  // De dónde viene: permite distinguir las historias de la bio o de un privado.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setCanal({
      utmSource: q.get("utm_source") || CANAL_POR_DEFECTO.utmSource,
      utmMedium: q.get("utm_medium") || CANAL_POR_DEFECTO.utmMedium,
      utmCampaign: q.get("utm_campaign") || CANAL_POR_DEFECTO.utmCampaign,
    });
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEstado("enviando");

    try {
      const res = await fetch("/api/programa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, ...canal, consentMarketing: true }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "No he podido enviártelo. Inténtalo otra vez.");
        setEstado("idle");
        return;
      }
      eventoMeta("Lead", { content_name: "Dossier" });
      setEstado("enviado");
    } catch {
      setError("No he podido enviártelo. Inténtalo otra vez.");
      setEstado("idle");
    }
  }

  if (estado === "enviado") {
    return (
      <div className="card-flat text-center">
        <CheckCircle size={28} className="text-blush-500 mx-auto" />
        <h2 className="font-heading text-2xl text-charcoal font-medium mt-4">
          Te lo acabo de mandar
        </h2>
        <p className="text-sm text-charcoal-light mt-3 leading-relaxed">
          Mira tu correo. Si en cinco minutos no está, revisa el spam: es un
          adjunto con enlace y a veces se despista.
        </p>
        {/*
          El enlace directo también aquí: si el correo tarda o se pierde, ya lo
          tiene delante. Lo que importa es que lo lea, no que abra el email.
        */}
        <a
          href={ENLACE_DOSSIER}
          target="_blank"
          rel="noopener"
          className="btn-secondary mt-6"
        >
          Abrirlo ahora
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="card">
      <div className="space-y-5">
        <div>
          <label htmlFor="d-name" className="input-label">
            Tu nombre
          </label>
          <input
            id="d-name"
            className="input"
            value={datos.name}
            onChange={(e) => setDatos({ ...datos, name: e.target.value })}
            required
            minLength={2}
          />
        </div>

        <div>
          <label htmlFor="d-email" className="input-label">
            Tu email
          </label>
          <input
            id="d-email"
            type="email"
            className="input"
            placeholder="nombre@correo.com"
            value={datos.email}
            onChange={(e) => setDatos({ ...datos, email: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="d-cuando" className="input-label">
            ¿Cuándo compites?
          </label>
          <select
            id="d-cuando"
            className="input"
            value={datos.competeWhen}
            onChange={(e) =>
              setDatos({ ...datos, competeWhen: e.target.value })
            }
            required
          >
            <option value="">Elige una</option>
            {CUANDO_COMPITES.map((c) => (
              <option key={c.valor} value={c.valor}>
                {c.etiqueta}
              </option>
            ))}
          </select>
          <p className="text-xs text-charcoal-lighter mt-1.5">
            Para saber si te da tiempo esta temporada o te toca la siguiente.
          </p>
        </div>

        <label className="flex items-start gap-3 text-xs text-charcoal-light leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-0.5 shrink-0"
          />
          <span>
            Quiero recibir el dossier y los correos de The Heels sobre posing de
            competición. Puedo darme de baja cuando quiera.
          </span>
        </label>

        {error && (
          <p className="text-sm text-blush-700 bg-blush-50 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={estado === "enviando"}
        >
          {estado === "enviando" ? (
            "Enviando…"
          ) : (
            <>
              <Send size={15} className="mr-2" />
              Mándame el dossier
            </>
          )}
        </button>

        <p className="text-xs text-charcoal-lighter text-center">
          Llega al instante.
        </p>
        <NotaPrivacidad para="mandarte el dossier y los correos que has aceptado" />
      </div>
    </form>
  );
}
