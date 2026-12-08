"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Plus, Trash2, AlertCircle, Clock, Eye, EyeOff,
  Save, ChevronDown, ChevronRight, Gift, Video,
} from "lucide-react";

type Leccion = {
  id: string;
  title: string;
  content: string | null;
  durationMin: number;
  free: boolean;
  videoProvider: string | null;
  videoId: string | null;
};

type Modulo = {
  id: string;
  title: string;
  summary: string | null;
  lessons: Leccion[];
};

type Formacion = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  price: number;
  level: string;
  published: boolean;
  durationMin: number;
  modules: Modulo[];
  _count: { enrollments: number };
};

const NIVELES = ["TODOS", "INICIACION", "INTERMEDIO", "AVANZADO"];

export default function EditarFormacionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [formacion, setFormacion] = useState<Formacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);

  const [ficha, setFicha] = useState({
    title: "", subtitle: "", description: "", price: "", level: "TODOS", slug: "",
  });

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/courses/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se ha podido cargar");

      setFormacion(data);
      setFicha({
        title: data.title,
        subtitle: data.subtitle || "",
        description: data.description || "",
        price: String(data.price),
        level: data.level,
        slug: data.slug,
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  async function llamar(url: string, method: string, body?: unknown) {
    setError("");
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Ha fallado la operación");
    return data;
  }

  async function guardarFicha() {
    setGuardando(true);
    try {
      await llamar(`/api/admin/courses/${id}`, "PATCH", { ...ficha, price: Number(ficha.price) });
      await cargar();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  async function alternarPublicado() {
    try {
      await llamar(`/api/admin/courses/${id}`, "PATCH", { published: !formacion?.published });
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function accion(fn: () => Promise<unknown>) {
    try {
      await fn();
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-blush-200 border-t-blush-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!formacion) {
    return (
      <div className="card text-center py-16 max-w-2xl mx-auto">
        <AlertCircle size={32} className="text-red-300 mx-auto mb-3" />
        <p className="text-sm text-red-500">{error || "Formación no encontrada"}</p>
        <Link href="/admin/formaciones" className="btn-secondary mt-6 inline-flex">Volver</Link>
      </div>
    );
  }

  const totalLecciones = formacion.modules.reduce((s, m) => s + m.lessons.length, 0);

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <Link
        href="/admin/formaciones"
        className="inline-flex items-center gap-2 text-xs text-charcoal-lighter hover:text-blush-500 mb-6"
      >
        <ArrowLeft size={14} /> Formaciones
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl text-charcoal font-light">{formacion.title}</h1>
          <p className="text-xs text-charcoal-lighter mt-1">
            {formacion.modules.length} módulos · {totalLecciones} lecciones · {formacion.durationMin} min
            {formacion._count.enrollments > 0 && ` · ${formacion._count.enrollments} matriculadas`}
          </p>
        </div>
        <button
          onClick={alternarPublicado}
          className={formacion.published ? "btn-secondary gap-2" : "btn-primary gap-2"}
        >
          {formacion.published ? <EyeOff size={14} /> : <Eye size={14} />}
          {formacion.published ? "Despublicar" : "Publicar"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm mb-6">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* ── Ficha ────────────────────────────────────────────── */}
      <section className="card mb-8 space-y-4">
        <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-charcoal-lighter">Ficha</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Título</label>
            <input className="input" value={ficha.title}
              onChange={(e) => setFicha({ ...ficha, title: e.target.value })} />
          </div>
          <div>
            <label className="input-label">Subtítulo</label>
            <input className="input" value={ficha.subtitle}
              onChange={(e) => setFicha({ ...ficha, subtitle: e.target.value })} />
          </div>
          <div>
            <label className="input-label">Precio (€)</label>
            <input className="input" type="number" min="0" step="1" value={ficha.price}
              onChange={(e) => setFicha({ ...ficha, price: e.target.value })} />
          </div>
          <div>
            <label className="input-label">Nivel</label>
            <select className="input" value={ficha.level}
              onChange={(e) => setFicha({ ...ficha, level: e.target.value })}>
              {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="input-label">Slug (URL)</label>
            <input className="input font-mono text-xs" value={ficha.slug}
              onChange={(e) => setFicha({ ...ficha, slug: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="input-label">Descripción</label>
          <textarea className="input min-h-[110px]" value={ficha.description}
            onChange={(e) => setFicha({ ...ficha, description: e.target.value })} />
        </div>

        <button onClick={guardarFicha} disabled={guardando} className="btn-primary gap-2">
          <Save size={14} />
          {guardando ? "Guardando..." : "Guardar ficha"}
        </button>
      </section>

      {/* ── Temario ──────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-charcoal-lighter">Temario</h2>

        {formacion.modules.map((modulo, i) => (
          <div key={modulo.id} className="card-flat bg-white border-blush-50 p-0 overflow-hidden">
            <div className="flex items-center justify-between gap-3 p-4 bg-blush-50/40">
              <button
                onClick={() => setAbierto(abierto === modulo.id ? null : modulo.id)}
                className="flex items-center gap-3 text-left flex-1"
              >
                {abierto === modulo.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <div>
                  <p className="font-heading text-lg text-charcoal">
                    <span className="text-blush-400 mr-2">{i + 1}.</span>{modulo.title}
                  </p>
                  {modulo.summary && (
                    <p className="text-xs text-charcoal-lighter italic mt-0.5">{modulo.summary}</p>
                  )}
                </div>
              </button>
              <span className="text-xs text-charcoal-lighter whitespace-nowrap">
                {modulo.lessons.length} lec
              </span>
              <button
                onClick={() => {
                  if (confirm(`¿Borrar el módulo "${modulo.title}" y sus ${modulo.lessons.length} lecciones?`)) {
                    accion(() => llamar(`/api/admin/modules/${modulo.id}`, "DELETE"));
                  }
                }}
                className="p-2 text-charcoal-lighter hover:text-red-500 transition-colors"
                aria-label={`Borrar módulo ${modulo.title}`}
              >
                <Trash2 size={14} />
              </button>
            </div>

            {abierto === modulo.id && (
              <div className="p-4 space-y-3">
                {modulo.lessons.map((leccion, j) => (
                  <LeccionFila
                    key={leccion.id}
                    leccion={leccion}
                    indice={j + 1}
                    onGuardar={(datos) =>
                      accion(() => llamar(`/api/admin/lessons/${leccion.id}`, "PATCH", datos))
                    }
                    onBorrar={() => {
                      if (confirm(`¿Borrar la lección "${leccion.title}"?`)) {
                        accion(() => llamar(`/api/admin/lessons/${leccion.id}`, "DELETE"));
                      }
                    }}
                  />
                ))}

                <NuevaLeccion
                  onCrear={(datos) =>
                    accion(() => llamar(`/api/admin/modules/${modulo.id}/lessons`, "POST", datos))
                  }
                />
              </div>
            )}
          </div>
        ))}

        <NuevoModulo
          onCrear={(datos) =>
            accion(() => llamar(`/api/admin/courses/${id}/modules`, "POST", datos))
          }
        />
      </section>

      {/* ── Zona peligrosa ───────────────────────────────────── */}
      <section className="mt-12 pt-6 border-t border-blush-100">
        <button
          onClick={() => {
            if (confirm(`¿Borrar "${formacion.title}" con todo su temario? No se puede deshacer.`)) {
              accion(async () => {
                await llamar(`/api/admin/courses/${id}`, "DELETE");
                router.push("/admin/formaciones");
              });
            }
          }}
          className="text-xs text-charcoal-lighter hover:text-red-500 inline-flex items-center gap-2"
        >
          <Trash2 size={12} /> Borrar esta formación
        </button>
        {formacion._count.enrollments > 0 && (
          <p className="text-xs text-charcoal-lighter italic mt-2">
            Con {formacion._count.enrollments} alumna(s) matriculada(s) no se puede borrar. Despublícala.
          </p>
        )}
      </section>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function LeccionFila({
  leccion, indice, onGuardar, onBorrar,
}: {
  leccion: Leccion;
  indice: number;
  onGuardar: (datos: Partial<Leccion>) => void;
  onBorrar: () => void;
}) {
  const [editando, setEditando] = useState(false);
  const [datos, setDatos] = useState({
    title: leccion.title,
    durationMin: String(leccion.durationMin),
    free: leccion.free,
    videoId: leccion.videoId || "",
    content: leccion.content || "",
  });

  if (!editando) {
    return (
      <div className="flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-blush-50/40 group">
        <span className="text-xs text-charcoal-lighter w-5 tabular-nums">{indice}</span>
        <button onClick={() => setEditando(true)} className="flex-1 text-left text-sm text-charcoal">
          {leccion.title}
        </button>
        {leccion.free && (
          <span className="badge badge-blush gap-1"><Gift size={10} /> Gratis</span>
        )}
        {leccion.videoId ? (
          <span className="text-emerald-500" title="Vídeo asignado"><Video size={12} /></span>
        ) : (
          <span className="text-charcoal-lighter/40" title="Sin vídeo"><Video size={12} /></span>
        )}
        <span className="text-xs text-charcoal-lighter flex items-center gap-1 tabular-nums">
          <Clock size={10} />{leccion.durationMin}'
        </span>
        <button
          onClick={onBorrar}
          className="p-1.5 text-charcoal-lighter hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label={`Borrar lección ${leccion.title}`}
        >
          <Trash2 size={12} />
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-blush-50/40 border border-blush-100 space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <label className="input-label">Título</label>
          <input className="input" value={datos.title}
            onChange={(e) => setDatos({ ...datos, title: e.target.value })} />
        </div>
        <div>
          <label className="input-label">Minutos</label>
          <input className="input" type="number" min="0" value={datos.durationMin}
            onChange={(e) => setDatos({ ...datos, durationMin: e.target.value })} />
        </div>
      </div>

      <div>
        <label className="input-label">ID del vídeo en Bunny</label>
        <input className="input font-mono text-xs" value={datos.videoId}
          placeholder="Se rellena cuando el vídeo esté subido"
          onChange={(e) => setDatos({ ...datos, videoId: e.target.value })} />
      </div>

      <div>
        <label className="input-label">Contenido (Markdown)</label>
        <textarea className="input min-h-[120px] font-mono text-xs" value={datos.content}
          onChange={(e) => setDatos({ ...datos, content: e.target.value })} />
      </div>

      <label className="flex items-center gap-2 text-sm text-charcoal-light cursor-pointer">
        <input type="checkbox" checked={datos.free}
          onChange={(e) => setDatos({ ...datos, free: e.target.checked })} />
        Lección gratuita (visible sin comprar)
      </label>

      <div className="flex gap-2">
        <button
          onClick={() => {
            onGuardar({
              title: datos.title,
              durationMin: Number(datos.durationMin),
              free: datos.free,
              videoId: datos.videoId,
              videoProvider: datos.videoId ? "BUNNY" : null,
              content: datos.content,
            });
            setEditando(false);
          }}
          className="btn-primary py-2 px-4 text-xs gap-2"
        >
          <Save size={12} /> Guardar
        </button>
        <button onClick={() => setEditando(false)} className="btn-ghost py-2 px-4 text-xs">
          Cancelar
        </button>
      </div>
    </div>
  );
}

function NuevaLeccion({ onCrear }: { onCrear: (datos: unknown) => void }) {
  const [title, setTitle] = useState("");
  const [durationMin, setDuration] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onCrear({ title, durationMin: Number(durationMin || 0) });
        setTitle("");
        setDuration("");
      }}
      className="flex gap-2 pt-2 border-t border-blush-50"
    >
      <input
        className="input flex-1" placeholder="Nueva lección..."
        value={title} onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className="input w-24" type="number" min="0" placeholder="min"
        value={durationMin} onChange={(e) => setDuration(e.target.value)}
      />
      <button type="submit" className="btn-secondary px-4 gap-1.5 text-xs whitespace-nowrap">
        <Plus size={12} /> Añadir
      </button>
    </form>
  );
}

function NuevoModulo({ onCrear }: { onCrear: (datos: unknown) => void }) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onCrear({ title, summary });
        setTitle("");
        setSummary("");
      }}
      className="card-flat bg-blush-50/30 border-dashed border-blush-200 space-y-3 p-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          className="input" placeholder="Título del nuevo módulo"
          value={title} onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="input" placeholder="Resumen (opcional)"
          value={summary} onChange={(e) => setSummary(e.target.value)}
        />
      </div>
      <button type="submit" className="btn-secondary gap-2 text-xs">
        <Plus size={12} /> Añadir módulo
      </button>
    </form>
  );
}
