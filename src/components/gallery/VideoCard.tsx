"use client";

import Link from "next/link";
import { Play, Clock, User } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { motion } from "framer-motion";

interface VideoCardProps {
  id: number;
  youtubeId: string;
  titulo: string;
  thumbnailUrl: string;
  canalNombre: string;
  duracion: number;
  nivel?: string;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoCard({
  id,
  titulo,
  thumbnailUrl,
  canalNombre,
  duracion,
  nivel,
}: VideoCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Link
        href={`/video/${id}`}
        className="group flex w-[280px] flex-shrink-0 flex-col overflow-hidden rounded-xl bg-zinc-900/80 ring-1 ring-zinc-800 transition-all hover:ring-indigo-500/50"
      >
        <div className="relative aspect-video overflow-hidden bg-zinc-800">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={titulo}
              className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-zinc-600">
              <Play size={48} />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
            <div className="flex size-14 items-center justify-center rounded-full bg-indigo-600/90 opacity-0 transition-all group-hover:opacity-100">
              <Play size={24} className="ml-1 fill-white text-white" />
            </div>
          </div>
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-xs text-zinc-300">
            <Clock size={12} />
            {formatDuration(duracion)}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <h3 className="line-clamp-2 text-sm font-medium leading-tight text-zinc-100">
            {titulo}
          </h3>
          <div className="mt-auto flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <User size={12} />
              <span className="truncate">{canalNombre}</span>
            </div>
            {nivel && (
              <Badge
                variant={
                  nivel === "principiante"
                    ? "success"
                    : nivel === "intermedio"
                      ? "warning"
                      : "info"
                }
              >
                {nivel}
              </Badge>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
