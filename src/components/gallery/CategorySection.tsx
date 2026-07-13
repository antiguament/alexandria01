"use client";

import Link from "next/link";
import { ChevronRight, FolderOpen } from "lucide-react";
import { VideoCard } from "./VideoCard";

interface VideoItem {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  thumbnailUrl: string;
  canalNombre: string;
  duracion: number;
}

interface CategorySectionProps {
  titulo: string;
  slug: string;
  icono?: string;
  color?: string;
  videos: VideoItem[];
  nivel?: string;
}

export function CategorySection({
  titulo,
  slug,
  color = "#6366f1",
  videos,
  nivel,
}: CategorySectionProps) {
  if (videos.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex size-9 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${color}20` }}
          >
            <FolderOpen size={18} style={{ color }} />
          </div>
          <h2 className="text-lg font-semibold text-zinc-100">{titulo}</h2>
        </div>
        <Link
          href={`/ruta/${slug}`}
          className="flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
        >
          Ver todo
          <ChevronRight size={16} />
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-track-zinc-900 scrollbar-thumb-zinc-700">
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            id={video.id}
            youtubeId={video.youtubeId}
            titulo={video.tituloPersonalizado}
            thumbnailUrl={video.thumbnailUrl}
            canalNombre={video.canalNombre}
            duracion={video.duracion}
            nivel={nivel}
          />
        ))}
      </div>
    </section>
  );
}
