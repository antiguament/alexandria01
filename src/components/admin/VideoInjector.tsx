"use client";

import { useState, useEffect, useCallback, startTransition } from "react";
import { Loader2, Sparkles, Rocket, X, Check } from "lucide-react";

interface SelectedVideo {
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

interface VideoInjectorProps {
  video: SelectedVideo | null;
  onClear: () => void;
  onSaved: () => void;
}

export function VideoInjector({ video, onClear, onSaved }: VideoInjectorProps) {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [rutaId, setRutaId] = useState("");
  const [moduloId, setModuloId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [resumen, setResumen] = useState("");
  const [notas, setNotas] = useState("");
  const [concepto, setConcepto] = useState("");
  const [puntos, setPuntos] = useState("50");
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

  useEffect(() => {
    if (video) {
      startTransition(() => {
        setTitulo(video.titulo);
        setResumen("");
        setNotas("");
        setConcepto("");
        setPuntos("50");
        setProcessed(false);
        setProcessError("");
        setDone(false);
        setRutaId("");
        setModuloId("");
        setModulos([]);
      });
    }
  }, [video]);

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
    if (!video || processing || processed) return;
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
      if (data.concepto) setConcepto(data.concepto);
      setProcessed(true);
    } catch {
      setProcessError("Error de conexión");
    } finally {
      setProcessing(false);
    }
  };

  const handlePublish = async () => {
    if (!rutaId || !moduloId || !titulo.trim() || saving || !video) return;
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
      setTimeout(() => {
        onSaved();
        onClear();
      }, 1500);
    } catch {
      alert("Error al publicar el video");
    } finally {
      setSaving(false);
    }
  };

  if (!video) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 py-16 text-center">
        <Rocket size={32} className="mb-3 text-zinc-700" />
        <p className="text-sm font-medium text-zinc-500">Inyector de videos</p>
        <p className="mt-1 text-xs text-zinc-700">
          Selecciona un video del radar para empezar
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-800/40 bg-emerald-950/20 py-16 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-500/20">
          <Check size={24} className="text-emerald-400" />
        </div>
        <p className="text-sm font-semibold text-emerald-300">¡Video publicado!</p>
        <p className="mt-1 text-xs text-zinc-500">Disponible en la biblioteca</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-200">
          💉 Inyector
        </h3>
        <button onClick={onClear} className="rounded-lg p-1 text-zinc-600 hover:text-zinc-400">
          <X size={16} />
        </button>
      </div>

      <div className="flex gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
        <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
          <img src={video.thumbnailUrl} alt="" className="size-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-xs font-medium text-zinc-200">{video.titulo}</p>
          <p className="mt-1 text-[10px] text-zinc-500">{video.canalNombre}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Ruta</label>
          <select
            value={rutaId}
            onChange={(e) => loadModulos(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-indigo-500/50"
          >
            <option value="">Seleccionar</option>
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
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-indigo-500/50 disabled:opacity-40"
          >
            <option value="">Seleccionar</option>
            {modulos.map((m) => (
              <option key={m.id} value={m.id}>{m.titulo}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={processWithAI}
        disabled={processing || processed}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-800/40 bg-indigo-950/30 px-4 py-2.5 text-sm font-medium text-indigo-300 transition-all hover:bg-indigo-900/30 hover:text-indigo-200 disabled:opacity-40"
      >
        {processing ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Sparkles size={16} />
        )}
        {processing
          ? "Generando magia..."
          : processed
            ? "¡Contenido generado!"
            : "✨ Generar Magia"}
      </button>

      {processError && (
        <div className="rounded-lg border border-red-900/40 bg-red-950/20 px-3 py-2 text-xs text-red-400">
          {processError}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-zinc-400">Título adaptado</label>
        <input
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-indigo-500/50"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-zinc-400">Descripción premium</label>
        <textarea
          value={resumen}
          onChange={(e) => setResumen(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
        />
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Concepto</label>
          <input
            type="text"
            value={concepto}
            onChange={(e) => setConcepto(e.target.value)}
            placeholder="Ej: Riesgo Asimétrico"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-indigo-500/50 placeholder:text-zinc-600"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Puntos</label>
          <input
            type="number"
            value={puntos}
            onChange={(e) => setPuntos(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-indigo-500/50"
          />
        </div>
      </div>

      <button
        onClick={handlePublish}
        disabled={!rutaId || !moduloId || !titulo.trim() || saving}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500 disabled:opacity-40"
      >
        {saving && <Loader2 size={16} className="animate-spin" />}
        <Rocket size={16} />
        Publicar en Alexandria
      </button>
    </div>
  );
}
