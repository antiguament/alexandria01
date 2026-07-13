"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Loader2, Trash2, Edit3, X, ChevronDown } from "lucide-react";
import { ModulosManager } from "./ModulosManager";

interface Categoria {
  id: number;
  nombre: string;
}

interface Ruta {
  id: number;
  titulo: string;
  slug: string;
  descripcion: string;
  icono: string;
  color: string;
  activo: boolean;
  categorias: { categoria: Categoria }[];
  modulos: { id: number; titulo: string }[];
}

export function RutasManager() {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [slug, setSlug] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [expandedRutaId, setExpandedRutaId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/rutas")
      .then((r) => r.json())
      .then(setRutas)
      .finally(() => setLoading(false));
  }, []);

  const loadRutas = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/rutas")
      .then((r) => r.json())
      .then(setRutas)
      .finally(() => setLoading(false));
  }, []);

  const generateSlug = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const handleTituloChange = (val: string) => {
    setTitulo(val);
    if (!editingId) setSlug(generateSlug(val));
  };

  const handleSave = async () => {
    if (!titulo.trim() || !slug.trim() || saving) return;
    setSaving(true);
    try {
      const body = { titulo: titulo.trim(), slug: slug.trim(), descripcion, icono: "book-open", color: "#6366f1", activo: true };
      if (editingId) {
        await fetch("/api/admin/rutas", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, ...body }),
        });
      } else {
        await fetch("/api/admin/rutas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      resetForm();
      loadRutas();
    } catch {
      alert("Error al guardar ruta");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta ruta y todo su contenido?")) return;
    try {
      await fetch(`/api/admin/rutas?id=${id}`, { method: "DELETE" });
      loadRutas();
    } catch {
      alert("Error al eliminar");
    }
  };

  const handleEdit = (ruta: Ruta) => {
    setEditingId(ruta.id);
    setTitulo(ruta.titulo);
    setSlug(ruta.slug);
    setDescripcion(ruta.descripcion);
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setTitulo("");
    setSlug("");
    setDescripcion("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 size={24} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{rutas.length} rutas creadas</p>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <Plus size={16} />
            Nueva ruta
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-xl border border-zinc-700/50 bg-zinc-800/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-zinc-200">
              {editingId ? "Editar ruta" : "Nueva ruta"}
            </h4>
            <button onClick={resetForm} className="text-zinc-500 hover:text-zinc-300">
              <X size={16} />
            </button>
          </div>
          <div className="space-y-3">
            <input
              type="text"
              value={titulo}
              onChange={(e) => handleTituloChange(e.target.value)}
              placeholder="Título de la ruta"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50"
            />
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug-de-la-ruta"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-400 outline-none focus:border-indigo-500/50 font-mono"
            />
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción"
              rows={2}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
            />
            <button
              onClick={handleSave}
              disabled={!titulo.trim() || !slug.trim() || saving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editingId ? "Actualizar ruta" : "Crear ruta"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {rutas.length === 0 && !showForm && (
          <p className="py-8 text-center text-sm text-zinc-600">
            No hay rutas aún. Crea la primera para empezar.
          </p>
        )}
        {rutas.map((ruta) => (
          <div key={ruta.id}>
            <div
              onClick={() =>
                setExpandedRutaId(expandedRutaId === ruta.id ? null : ruta.id)
              }
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-800/50 bg-zinc-900/50 px-4 py-3 hover:bg-zinc-900/80"
            >
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-transform ${
                  expandedRutaId === ruta.id ? "rotate-180" : ""
                }`}
                style={{ backgroundColor: `${ruta.color}20` }}
              >
                <ChevronDown size={16} style={{ color: ruta.color }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-200">{ruta.titulo}</p>
                <p className="text-xs text-zinc-600">{ruta.modulos.length} módulos</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleEdit(ruta); }} className="rounded-lg p-2 text-zinc-600 hover:text-zinc-300">
                <Edit3 size={15} />
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleDelete(ruta.id); }} className="rounded-lg p-2 text-zinc-600 hover:text-red-400">
                <Trash2 size={15} />
              </button>
            </div>
            {expandedRutaId === ruta.id && (
              <ModulosManager rutaId={ruta.id} rutaTitulo={ruta.titulo} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
