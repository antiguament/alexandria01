"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Loader2, Check, Sparkles } from "lucide-react";

interface YouTubeResult {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
}

interface Ruta {
  id: number;
  titulo: string;
}

interface Modulo {
  id: number;
  titulo: string;
  nivel: string;
}

interface AddVideoModalProps {
  video: YouTubeResult;
  onClose: () => void;
  onSaved: () => void;
}

export function AddVideoModal({ video, onClose, onSaved }: AddVideoModalProps) {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [rutaId, setRutaId] = useState("");
  const [moduloId, setModuloId] = useState("");
  const [titulo, setTitulo] = useState(video.titulo);
  const [resumen, setResumen] = useState("");
  const [notas, setNotas] = useState("");
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [processError, setProcessError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch("/api/admin/rutas")
      .then((r) => r.json())
      .then(setRutas)
      .catch(() => {});
  }, []);

  const loadModulos = useCallback((ruta: string) => {
    setRutaId(ruta);
    setModuloId("");
    setModulos([]);
    const id = parseInt(ruta, 10);
    if (!id) return;
    fetch(`/api/admin/modulos?rutaId=${id}`)
      .then((r) => r.json())
      .then(setModulos)
      .catch(() => {});
  }, []);

  const processWithAI = async () => {
    if (processing || processed) return;
    setProcessing(true);
    setProcessError("");
    try {
      const res = await fetch(`/api/admin/process-video?videoId=${video.youtubeId}`);
      const data = await res.json();
      if (!res.ok) {
        setProcessError(data.error || "Error al procesar");
        return;
      }
      if (data.resumen) setResumen(data.resumen);
      if (data.notasTecnicas) setNotas(data.notasTecnicas);
      setProcessed(true);
    } catch {
      setProcessError("Error de conexión");
    } finally {
      setProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!rutaId || !moduloId || !titulo.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduloId: parseInt(moduloId, 10),
          youtubeId: video.youtubeId,
          tituloPersonalizado: titulo.trim(),
          resumen,
          notasTecnicas: notas,
          canalNombre: video.canalNombre,
          canalUrl: video.canalUrl,
          thumbnailUrl: video.thumbnailUrl,
          orden: 0,
        }),
      });
      if (!res.ok) throw new Error("Error al guardar");
      setDone(true);
      setTimeout(() => onSaved(), 1200);
    } catch {
      alert("Error al guardar el video");
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-zinc-900 px-10 py-12 text-center ring-1 ring-zinc-800">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/20">
            <Check size={28} className="text-emerald-400" />
          </div>
          <p className="text-lg font-semibold text-zinc-100">Video guardado</p>
          <p className="text-sm text-zinc-500">Asignado a la biblioteca correctamente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-t-2xl bg-zinc-900 ring-1 ring-zinc-800 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h3 className="text-base font-semibold text-zinc-100">Añadir video a biblioteca</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
          <div className="flex gap-3">
            <div className="aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
              <img src={video.thumbnailUrl} alt="" className="size-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-zinc-200">{video.titulo}</p>
              <p className="mt-0.5 text-xs text-zinc-500">{video.canalNombre}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Ruta</label>
              <select
                value={rutaId}
                onChange={(e) => loadModulos(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500/50"
              >
                <option value="">Seleccionar ruta</option>
                {rutas.map((r) => (
                  <option key={r.id} value={r.id}>{r.titulo}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Módulo</label>
              <select
                value={moduloId}
                onChange={(e) => setModuloId(e.target.value)}
                disabled={!rutaId}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500/50 disabled:opacity-40"
              >
                <option value="">Seleccionar módulo</option>
                {modulos.map((m) => (
                  <option key={m.id} value={m.id}>{m.titulo}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={processWithAI}
            disabled={processing || processed}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-800/40 bg-indigo-950/30 px-4 py-3 text-sm font-medium text-indigo-300 transition-all hover:bg-indigo-900/30 hover:text-indigo-200 disabled:opacity-40"
          >
            {processing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Sparkles size={16} />
            )}
            {processing
              ? "Extrayendo transcripción y generando contenido..."
              : processed
                ? "¡Contenido generado con IA!"
                : "Procesar con IA"}
          </button>

          {processError && (
            <div className="rounded-lg border border-red-900/40 bg-red-950/20 px-4 py-2.5 text-xs text-red-400">
              {processError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Título personalizado</label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Resumen</label>
            <textarea
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Notas técnicas</label>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-zinc-800 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-200"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!rutaId || !moduloId || !titulo.trim() || saving}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-500 disabled:opacity-40"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Guardar en biblioteca
          </button>
        </div>
      </div>
    </div>
  );
}
