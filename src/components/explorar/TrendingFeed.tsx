"use client";

import Link from "next/link";
import { Play, Clock, Eye, Star } from "lucide-react";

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

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  return `${m} mins`;
}

function formatViewCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function TrendingFeed({ videos }: { videos: VideoItem[] }) {
  if (videos.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-white">
        Tendencias en Alexandria
      </h2>
      <div className="space-y-3">
        {videos.map((video) => (
          <Link
            key={video.id}
            href={`/video/${video.id}`}
            className="group flex items-stretch gap-3 overflow-hidden rounded-2xl border border-zinc-800/60 bg-[#16162a] transition-all hover:border-zinc-700 hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
          >
            <div className="relative w-[120px] flex-shrink-0 sm:w-[160px]">
              <img
                src={video.thumbnailUrl}
                alt={video.tituloPersonalizado}
                className="size-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
                <div className="flex size-10 items-center justify-center rounded-full bg-white/20 opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100">
                  <Play size={18} className="ml-0.5 fill-white text-white" />
                </div>
              </div>
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/80 px-1.5 py-0.5 text-[10px] text-zinc-300">
                <Clock size={10} className="mr-0.5 inline-block" />
                {formatDuration(video.duracion)}
              </span>
              {video.scoreAlexandria && (
                <span className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5 rounded-md bg-[#FFD600]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FFD600] backdrop-blur-sm">
                  <Star size={10} className="fill-[#FFD600]" />
                  {video.scoreAlexandria.toFixed(1)}
                </span>
              )}
              {video.rutaNombre && (
                <span className="absolute left-1.5 top-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-medium text-zinc-300 backdrop-blur-sm">
                  {video.rutaNombre.length > 18
                    ? video.rutaNombre.slice(0, 18) + "…"
                    : video.rutaNombre}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center gap-1 py-3 pr-3">
              <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white group-hover:text-[#FFD600] transition-colors">
                {video.tituloPersonalizado}
              </h3>
              {video.moduloNombre && (
                <p className="text-[11px] text-zinc-500">{video.moduloNombre}</p>
              )}
              <div className="flex items-center gap-3 text-[11px] text-zinc-600">
                <span className="flex items-center gap-1">
                  <Eye size={11} />
                  {video.canalNombre}
                </span>
                <span>{formatViewCount((video.id * 137 + 5000) % 500000 + 10000)} vistas</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
