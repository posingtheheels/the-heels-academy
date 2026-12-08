"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MessageCircle, X, Send, Sparkles, RotateCcw } from "lucide-react";

/**
 * Asistente flotante del panel de alumnas.
 *
 * Vive en el layout del dashboard, así que acompaña a la alumna en todas sus
 * pantallas. La conversación se guarda en sessionStorage: sobrevive a la
 * navegación entre páginas, pero no deja rastro al cerrar el navegador.
 */

type Mensaje = { role: "user" | "assistant"; content: string };

const CLAVE_SESION = "the-heels-chat";

const SUGERENCIAS = [
  "¿Cuántas sesiones me quedan?",
  "¿Cuándo es mi próxima clase?",
  "¿Cómo reservo una clase?",
  "Consejos para los cuartos de vuelta",
];

const SALUDO =
  "¡Hola! Soy **Aura**, la asistente de The Heels. Puedo consultarte tus sesiones, tus reservas y resolverte dudas de posing. ¿Qué necesitas?";

export default function ChatWidget() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Recuperamos la conversación al montar (cambio de página dentro del panel).
  useEffect(() => {
    try {
      const guardado = sessionStorage.getItem(CLAVE_SESION);
      if (guardado) setMensajes(JSON.parse(guardado));
    } catch {
      // Un sessionStorage corrupto no debe romper el panel: se empieza de cero.
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(mensajes));
    } catch {
      // Modo privado o cuota llena: la conversación simplemente no persiste.
    }
  }, [mensajes]);

  useEffect(() => {
    if (abierto) finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, abierto, enviando]);

  useEffect(() => {
    if (abierto) inputRef.current?.focus();
  }, [abierto]);

  async function enviar(pregunta: string) {
    const limpio = pregunta.trim();
    if (!limpio || enviando) return;

    setError(null);
    setTexto("");
    const conversacion: Mensaje[] = [...mensajes, { role: "user", content: limpio }];
    setMensajes(conversacion);
    setEnviando(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversacion }),
      });

      if (!res.ok || !res.body) {
        const detalle = await res.json().catch(() => null);
        throw new Error(detalle?.error || "No he podido responderte ahora mismo.");
      }

      // La respuesta llega en trozos: se pinta según se recibe.
      setMensajes([...conversacion, { role: "assistant", content: "" }]);

      const lector = res.body.getReader();
      const decoder = new TextDecoder();
      let acumulado = "";

      while (true) {
        const { done, value } = await lector.read();
        if (done) break;
        acumulado += decoder.decode(value, { stream: true });
        setMensajes([...conversacion, { role: "assistant", content: acumulado }]);
      }

      if (!acumulado.trim()) {
        throw new Error("No he podido responderte ahora mismo. Inténtalo otra vez.");
      }
    } catch (e: any) {
      setMensajes(conversacion);
      setError(e?.message || "Algo ha fallado. Inténtalo de nuevo en un momento.");
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  }

  function reiniciar() {
    setMensajes([]);
    setError(null);
  }

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-label={abierto ? "Cerrar asistente" : "Abrir asistente"}
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-blush-500 hover:bg-blush-600
                   text-white shadow-elegant flex items-center justify-center
                   transition-all duration-300 hover:scale-105 active:scale-95"
      >
        {abierto ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Panel */}
      {abierto && (
        <div
          className="fixed z-40 bg-white border border-blush-100 shadow-elegant animate-scale-in
                     inset-x-3 bottom-24 top-20 rounded-3xl
                     sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-24 sm:w-[380px] sm:h-[520px]
                     flex flex-col overflow-hidden"
        >
          {/* Cabecera */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-blush-50 bg-blush-50/60">
            <div className="w-9 h-9 rounded-full bg-blush-100 flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} className="text-blush-500" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-charcoal leading-tight">Aura</p>
              <p className="text-[11px] text-charcoal-lighter leading-tight">
                Asistente de The Heels
              </p>
            </div>
            {mensajes.length > 0 && (
              <button
                onClick={reiniciar}
                aria-label="Empezar de nuevo"
                className="p-2 text-charcoal-lighter hover:text-blush-500 transition-colors"
              >
                <RotateCcw size={15} />
              </button>
            )}
            <button
              onClick={() => setAbierto(false)}
              aria-label="Cerrar"
              className="p-2 text-charcoal-lighter hover:text-charcoal transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Conversación */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            <Burbuja role="assistant" content={SALUDO} />

            {mensajes.map((m, i) => (
              <Burbuja key={i} role={m.role} content={m.content} />
            ))}

            {enviando && mensajes[mensajes.length - 1]?.role === "user" && (
              <div className="flex gap-1.5 px-3 py-3">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 rounded-full bg-blush-300 animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            )}

            {error && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            {mensajes.length === 0 && (
              <div className="pt-2 space-y-2">
                {SUGERENCIAS.map((s) => (
                  <button
                    key={s}
                    onClick={() => enviar(s)}
                    className="block w-full text-left text-xs text-charcoal-light bg-blush-50/70
                               hover:bg-blush-100 border border-blush-100 rounded-xl px-3 py-2
                               transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={finRef} />
          </div>

          {/* Entrada */}
          <div className="border-t border-blush-50 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    enviar(texto);
                  }
                }}
                placeholder="Escribe tu pregunta..."
                maxLength={1000}
                className="flex-1 resize-none max-h-24 px-3 py-2.5 text-sm rounded-xl
                           bg-blush-50/50 border border-blush-100 text-charcoal
                           placeholder:text-charcoal-lighter/70
                           focus:outline-none focus:border-blush-300 transition-colors"
              />
              <button
                onClick={() => enviar(texto)}
                disabled={enviando || !texto.trim()}
                aria-label="Enviar"
                className="w-10 h-10 rounded-xl bg-blush-500 text-white flex items-center justify-center
                           flex-shrink-0 hover:bg-blush-600 disabled:opacity-40 disabled:hover:bg-blush-500
                           transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-[10px] text-charcoal-lighter/80 mt-2 text-center">
              Aura es un asistente automático y puede equivocarse.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function Burbuja({ role, content }: Mensaje) {
  const esAlumna = role === "user";

  return (
    <div className={`flex ${esAlumna ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed ${
          esAlumna
            ? "bg-blush-500 text-white rounded-2xl rounded-br-md"
            : "bg-blush-50 text-charcoal rounded-2xl rounded-bl-md"
        }`}
      >
        {esAlumna ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <div>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul: ({ children }) => (
                  <ul className="list-disc pl-4 mb-2 last:mb-0 space-y-1">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-4 mb-2 last:mb-0 space-y-1">{children}</ol>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-charcoal-darkest">{children}</strong>
                ),
                a: ({ href, children }) =>
                  href?.startsWith("/") ? (
                    <Link href={href} className="text-blush-600 underline underline-offset-2">
                      {children}
                    </Link>
                  ) : (
                    <span>{children}</span>
                  ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
