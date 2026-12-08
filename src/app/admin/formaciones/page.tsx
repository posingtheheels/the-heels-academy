"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap, Plus, AlertCircle, Clock, Layers,
  Users, ChevronRight, X, Euro,
} from "lucide-react";

type Formacion = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  price: number;
  level: string;
  published: boolean;
  durationMin: number;
  totalModulos: number;
  totalLecciones: number;
  totalMatriculas: number;
};

const NIVELES = ["TODOS", "INICIACION", "INTERMEDIO", "AVANZADO"];

export default function FormacionesPage() {
  const [formaciones, setFormaciones] = useState<Formacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [creando, setCreando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [nueva, setNueva] = useState({
    title: "", subtitle: "", price: "", level: "TODOS", description: "",
  });

  async function cargar() {
    try {
      const res = await fetch("/api/admin/courses");
      if (!res.ok) throw new Error("No se han podido cargar las formaciones");
      setFormaciones(await res.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nueva),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se ha podido crear");

      setNueva({ title: "", subtitle: "", price: "", level: "TODOS", description: "" });
      setCreando(false);
      await cargar();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl md:text-4xl text-charcoal font-light">
            Formaciones
          </h1>
          <p className="text-sm text-charcoal-lighter mt-1">
            Contenido grabado. No usa agenda ni consume sesiones de bono.
          </p>
        </div>
        <button onClick={() => setCreando(!creando)} className="btn-primary gap-2">
          {creando ? <X size={14} /> : <Plus size={14} />}
          {creando ? "Cancelar" : "Nueva formación"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm mb-6">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {creando && (
        <form onSubmit={crear} className="card mb-8 space-y-4">
          <h2 className="font-heading text-xl text-charcoal">Nueva formación</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Título</label>
              <input
                className="input" required autoFocus
                value={nueva.title}
                onChange={(e) => setNueva({ ...nueva, title: e.target.value })}
                placeholder="Peak Week & Backstage"
              />
            </div>
            <div>
              <label className="input-label">Subtítulo</label>
              <input
                className="input"
                value={nueva.subtitle}
                onChange={(e) => setNueva({ ...nueva, subtitle: e.target.value })}
                placeholder="La última semana, sin improvisar"
              />
            </div>
            <div>
              <label className="input-label">Precio (€)</label>
              <input
                className="input" type="number" min="0" step="1" required
                value={nueva.price}
                onChange={(e) => setNueva({ ...nueva, price: e.target.value })}
                placeholder="29"
              />
            </div>
            <div>
              <label className="input-label">Nivel</label>
              <select
                className="input"
                value={nueva.level}
                onChange={(e) => setNueva({ ...nueva, level: e.target.value })}
              >
                {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="input-label">Descripción</label>
            <textarea
              className="input min-h-[100px]"
              value={nueva.description}
              onChange={(e) => setNueva({ ...nueva, description: e.target.value })}
              placeholder="Qué se lleva la alumna al terminar."
            />
          </div>

          <p className="text-xs text-charcoal-lighter italic">
            Se crea en borrador. No será visible para nadie hasta que la publiques.
          </p>

          <button type="submit" disabled={guardando} className="btn-primary gap-2">
            {guardando ? "Creando..." : "Crear formación"}
          </button>
        </form>
      )}

      {cargando ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => <div key={i} className="card h-40 animate-pulse bg-blush-50/50" />)}
        </div>
      ) : formaciones.length === 0 ? (
        <div className="card text-center py-16">
          <GraduationCap size={32} className="text-blush-300 mx-auto mb-3" />
          <p className="text-sm text-charcoal-lighter">
            Todavía no hay formaciones. Crea la primera o lanza el seed de Peak Week.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {formaciones.map((f) => (
            <Link
              key={f.id}
              href={`/admin/formaciones/${f.id}`}
              className="card group hover:border-blush-200 transition-all flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-xl text-charcoal font-semibold leading-tight">
                    {f.title}
                  </h3>
                  {f.subtitle && (
                    <p className="text-xs text-charcoal-lighter italic mt-1">{f.subtitle}</p>
                  )}
                </div>
                <span className={f.published ? "badge badge-success" : "badge badge-warning"}>
                  {f.published ? "Publicada" : "Borrador"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-light">
                <span className="flex items-center gap-1.5"><Euro size={12} />{f.price} €</span>
                <span className="flex items-center gap-1.5"><Layers size={12} />{f.totalModulos} mód · {f.totalLecciones} lec</span>
                <span className="flex items-center gap-1.5"><Clock size={12} />{f.durationMin} min</span>
                <span className="flex items-center gap-1.5"><Users size={12} />{f.totalMatriculas}</span>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold text-blush-500 mt-auto group-hover:gap-2 transition-all">
                Editar temario <ChevronRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
