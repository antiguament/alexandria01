"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2, Trash2, Edit3, X, Play, Check } from "lucide-react";
import Link from "next/link";

interface ModuloInfo {
  id: number;
  titulo: string;
}

interface VideoRaw {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  resumen: string | null;
  notasTecnicas: string | null;
  canalNombre: string;
  thumbnailUrl: string;
  duracion: number;
}

interface RutaRaw {
  id: number;
  titulo: string;
  modulos: {
    id: number;
    titulo: string;
    videos: VideoRaw[];
  }[];
}

interface VideoItem extends VideoRaw {
  modulo: ModuloInfo & { ruta: { id: number; titulo: string } };
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function flattenVideos(rutas: RutaRaw[]): VideoItem[] {
  const result: VideoItem[] = [];
  for (const ruta of rutas) {
    for (const mod of ruta.modulos) {
      for (const v of mod.videos) {
        result.push({
          ...v,
          modulo: { id: mod.id, titulo: mod.titulo, ruta: { id: ruta.id, titulo: ruta.titulo } },
        });
      }
    }
  }
  return result;
}

export function VideosManager() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editResumen, setEditResumen] = useState("");
  const [editNotas, setEditNotas] = useState("");
  const [editYoutubeId, setEditYoutubeId] = useState("");

  useEffect(() => {
    fetch("/api/admin/rutas")
      .then((r) => r.json())
      .then((data: RutaRaw[]) => setVideos(flattenVideos(data)))
      .finally(() => setLoading(false));
  }, []);

  const loadVideos = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/rutas")
      .then((r) => r.json())
      .then((data: RutaRaw[]) => setVideos(flattenVideos(data)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar este video?")) return;
    try {
      await fetch(`/api/admin/videos?id=${id}`, { method: "DELETE" });
      loadVideos();
    } catch {
      alert("Error al eliminar");
    }
  };

  const handleEdit = (v: VideoItem) => {
    setEditingId(v.id);
    setEditTitulo(v.tituloPersonalizado);
    setEditResumen(v.resumen ?? "");
    setEditNotas(v.notasTecnicas ?? "");
    setEditYoutubeId(v.youtubeId);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editTitulo.trim()) return;
    try {
      await fetch("/api/admin/videos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          youtubeId: editYoutubeId.trim(),
          tituloPersonalizado: editTitulo.trim(),
          resumen: editResumen,
          notasTecnicas: editNotas,
        }),
      });
      setEditingId(null);
      loadVideos();
    } catch {
      alert("Error al actualizar");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 size={24} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
        <Play size={36} className="mb-3 opacity-50" />
        <p className="text-sm">No hay videos en la biblioteca</p>
        <p className="text-xs">Usa la pestaña &quot;Buscar en YouTube&quot; para añadir</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {videos.map((video) => (
        <div key={video.id}>
          {editingId === video.id ? (
            <div className="rounded-xl border border-indigo-500/30 bg-zinc-800/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-zinc-200">Editar video</h4>
                <button onClick={() => setEditingId(null)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">YouTube ID</label>
                  <input
                    type="text"
                    value={editYoutubeId}
                    onChange={(e) => setEditYoutubeId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-indigo-500/50"
                  />
                </div>
                <input
                  type="text"
                  value={editTitulo}
                  onChange={(e) => setEditTitulo(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50"
                />
                <textarea
                  value={editResumen}
                  onChange={(e) => setEditResumen(e.target.value)}
                  rows={2}
                  placeholder="Resumen"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
                />
                <textarea
                  value={editNotas}
                  onChange={(e) => setEditNotas(e.target.value)}
                  rows={2}
                  placeholder="Notas técnicas"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500/50 resize-none"
                />
                <button
                  onClick={handleSaveEdit}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  <Check size={16} />
                  Guardar cambios
                </button>
              </div>
            </div>
          ) : (
            <div className="group flex items-center gap-3 rounded-xl border border-zinc-800/50 bg-zinc-900/50 px-4 py-3 transition-all hover:border-zinc-700">
              <Link href={`/video/${video.id}`} className="relative w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-800 aspect-video">
                {video.thumbnailUrl ? (
                  <img src={video.thumbnailUrl} alt="" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-zinc-600">
                    <Play size={16} />
                  </div>
                )}
                {video.duracion > 0 && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] text-zinc-300">
                    {formatDuration(video.duracion)}
                  </span>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/video/${video.id}`} className="line-clamp-1 text-sm font-medium text-zinc-200 hover:text-indigo-400 transition-colors">
                  {video.tituloPersonalizado}
                </Link>
                <p className="truncate text-xs text-zinc-600">
                  {video.modulo.ruta.titulo} / {video.modulo.titulo}
                </p>
              </div>
              <button onClick={() => handleEdit(video)} className="rounded-lg p-2 text-zinc-600 opacity-0 hover:text-zinc-300 group-hover:opacity-100">
                <Edit3 size={15} />
              </button>
              <button onClick={() => handleDelete(video.id)} className="rounded-lg p-2 text-zinc-600 opacity-0 hover:text-red-400 group-hover:opacity-100">
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
