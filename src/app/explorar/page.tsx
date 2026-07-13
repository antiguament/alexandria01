"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { KnowledgeGrid } from "@/components/explorar/KnowledgeGrid";
import { TrendingFeed } from "@/components/explorar/TrendingFeed";

interface ColumnaData {
  id: number;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
  slug: string;
  totalVideos: number;
}

interface VideoItem {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  thumbnailUrl: string;
  canalNombre: string;
  duracion: number;
  scoreAlexandria?: number | null;
  moduloNombre?: string;
  rutaNombre?: string;
  rutaSlug?: string;
}

export default function ExplorarPage() {
  const [columnas, setColumnas] = useState<ColumnaData[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/rutas").then((r) => r.json()),
      fetch("/api/explorar/tendencias").then((r) => r.json()),
    ])
      .then(([rutas, tendencias]) => {
        const cols: ColumnaData[] = rutas.map((r: { id: number; titulo: string; slug: string; descripcion: string; icono: string; color: string; modulos: { videos: unknown[] }[] }) => ({
          id: r.id,
          nombre: r.titulo,
          descripcion: r.descripcion,
          icono: r.icono,
          color: r.color,
          slug: r.slug,
          totalVideos: r.modulos.reduce((sum, m) => sum + m.videos.length, 0),
        }));
        setColumnas(cols);
        setVideos(Array.isArray(tendencias) ? tendencias : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-24">
      <KnowledgeGrid columnas={columnas} />
      <TrendingFeed videos={videos} />
    </div>
  );
}
