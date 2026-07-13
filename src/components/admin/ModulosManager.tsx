"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Loader2, Trash2, Edit3, X } from "lucide-react";

interface Modulo {
  id: number;
  titulo: string;
  descripcion: string | null;
  orden: number;
  nivel: string;
  videos: { id: number }[];
}

interface ModulosManagerProps {
  rutaId: number;
  rutaTitulo: string;
}

export function ModulosManager({ rutaId, rutaTitulo }: ModulosManagerProps) {
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [orden, setOrden] = useState("");
  const [nivel, setNivel] = useState("principiante");
  const [saving, setSaving] = useState(false);

  const refetchModulos = useCallback(() => {
    fetch(`/api/admin/modulos?rutaId=${rutaId}`)
      .then((r) => r.json())
      .then((data) => setModulos(data.map((m: Modulo) => ({ ...m, videos: [] }))))
  }, [rutaId]);

  useEffect(() => {
    fetch(`/api/admin/modulos?rutaId=${rutaId}`)
      .then((r) => r.json())
      .then((data) => setModulos(data.map((m: Modulo) => ({ ...m, videos: [] }))))
      .finally(() => setLoading(false));
  }, [rutaId]);

  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setTitulo("");
    setDescripcion("");
    setOrden("");
    setNivel("principiante");
  };

  const handleEdit = (m: Modulo) => {
    setEditId(m.id);
    setTitulo(m.titulo);
    setDescripcion(m.descripcion ?? "");
    setOrden(String(m.orden));
    setNivel(m.nivel);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!titulo.trim() || saving) return;
    setSaving(true);
    const body = {
      rutaId,
      titulo: titulo.trim(),
      descripcion,
      orden: parseInt(orden, 10) || 0,
      nivel,
    };
    try {
      if (editId) {
        await fetch("/api/admin/modulos", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...body }),
        });
      } else {
        await fetch("/api/admin/modulos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      resetForm();
      refetchModulos();
    } catch {
      alert("Error al guardar módulo");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar este módulo y sus videos?")) return;
    try {
      await fetch(`/api/admin/modulos?id=${id}`, { method: "DELETE" });
      refetchModulos();
    } catch {
      alert("Error al eliminar");
    }
  };

  const niveles = ["principiante", "intermedio", "avanzado"];

  return (
    <div className="mt-3 space-y-3 pl-4 border-l-2 border-zinc-700/50">
      <div className="flex items-center justify-between">
        <h5 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          {rutaTitulo} — Módulos ({modulos.length})
        </h5>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 rounded-md bg-indigo-600/20 px-2.5 py-1 text-xs font-medium text-indigo-400 hover:bg-indigo-600/30"
          >
            <Plus size={13} />
            Añadir módulo
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-lg border border-zinc-700/50 bg-zinc-800/30 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              {editId ? "Editar módulo" : "Nuevo módulo"}
            </span>
            <button onClick={resetForm} className="text-zinc-600 hover:text-zinc-400">
              <X size={14} />
            </button>
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título del módulo"
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-indigo-500/50"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
                placeholder="Orden"
                className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-indigo-500/50"
              />
              <select
                value={nivel}
                onChange={(e) => setNivel(e.target.value)}
                className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-indigo-500/50"
              >
                {niveles.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción"
              rows={2}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
            />
            <button
              onClick={handleSave}
              disabled={!titulo.trim() || saving}
              className="flex items-center gap-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
            >
              {saving && <Loader2 size={12} className="animate-spin" />}
              {editId ? "Actualizar" : "Crear módulo"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 size={16} className="animate-spin text-zinc-600" />
        </div>
      ) : modulos.length === 0 && !showForm ? (
        <p className="py-4 text-center text-xs text-zinc-600">
          Sin módulos. Crea el primero.
        </p>
      ) : (
        <div className="space-y-1.5">
          {modulos.map((mod) => (
            <div
              key={mod.id}
              className="flex items-center gap-2 rounded-lg border border-zinc-800/50 bg-zinc-900/30 px-3 py-2"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded bg-zinc-800 text-[10px] font-medium text-zinc-500">
                {mod.orden}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-zinc-200">
                  {mod.titulo}
                </p>
                <span
                  className={`text-[10px] font-medium ${
                    mod.nivel === "principiante"
                      ? "text-emerald-400"
                      : mod.nivel === "intermedio"
                        ? "text-amber-400"
                        : "text-sky-400"
                  }`}
                >
                  {mod.nivel}
                </span>
              </div>
              <button
                onClick={() => handleEdit(mod)}
                className="rounded p-1 text-zinc-600 hover:text-zinc-300"
              >
                <Edit3 size={13} />
              </button>
              <button
                onClick={() => handleDelete(mod.id)}
                className="rounded p-1 text-zinc-600 hover:text-red-400"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
