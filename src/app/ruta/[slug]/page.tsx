"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Loader2,
  ChevronLeft,
  FolderOpen,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Play,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface Video {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  resumen: string | null;
  thumbnailUrl: string;
  canalNombre: string;
  duracion: number;
  orden: number;
}

interface Modulo {
  id: number;
  titulo: string;
  descripcion: string | null;
  nivel: string;
  videos: Video[];
}

interface Ruta {
  id: number;
  titulo: string;
  slug: string;
  descripcion: string;
  icono: string;
  color: string;
  modulos: Modulo[];
}

export default function RutaPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [ruta, setRuta] = useState<Ruta | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedModulo, setExpandedModulo] = useState<number | null>(null);

  useEffect(() => {
    if (params.slug) {
      fetch(`/api/rutas/${params.slug}`)
        .then((res) => res.json())
        .then(setRuta)
        .finally(() => setLoading(false));
    }
  }, [params.slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  if (!ruta) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
        <p className="text-lg">Ruta no encontrada</p>
        <Link href={session?.user ? "/dashboard" : "/"} className="mt-2 text-sm text-[#FFD600] hover:text-[#FFE44D]">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <Link
        href={session?.user ? "/dashboard" : "/"}
        className="mb-6 flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        <ChevronLeft size={16} />
        Volver
      </Link>

      <div className="mb-8 flex items-start gap-4">
        <div
          className="flex size-14 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${ruta.color}20` }}
        >
          <BookOpen size={28} style={{ color: ruta.color }} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">{ruta.titulo}</h1>
          <p className="mt-1 text-zinc-500">{ruta.descripcion}</p>
          <div className="mt-3 flex items-center gap-3 text-sm text-zinc-500">
            <span>{ruta.modulos.length} módulos</span>
            <span>·</span>
            <span>
              {ruta.modulos.reduce((acc, m) => acc + m.videos.length, 0)} videos
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {ruta.modulos.map((modulo) => (
          <div
            key={modulo.id}
            className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50"
          >
            <button
              onClick={() =>
                setExpandedModulo(
                  expandedModulo === modulo.id ? null : modulo.id
                )
              }
              className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-zinc-800/50"
            >
              <div className="flex items-center gap-3">
                <FolderOpen size={18} className="text-zinc-500" />
                <div>
                  <span className="text-sm font-medium text-zinc-200">
                    {modulo.titulo}
                  </span>
                  <span className="ml-2 text-xs text-zinc-600">
                    {modulo.videos.length} videos
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    modulo.nivel === "principiante"
                      ? "success"
                      : modulo.nivel === "intermedio"
                        ? "warning"
                        : "info"
                  }
                >
                  {modulo.nivel}
                </Badge>
                {expandedModulo === modulo.id ? (
                  <ChevronDown size={18} className="text-zinc-500" />
                ) : (
                  <ChevronRight size={18} className="text-zinc-500" />
                )}
              </div>
            </button>

            {expandedModulo === modulo.id && (
              <div className="border-t border-zinc-800">
                {modulo.videos.map((video, idx) => (
                  <Link
                    key={video.id}
                    href={`/video/${video.id}`}
                    className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-zinc-800/30"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-500">
                      {idx + 1}
                    </span>
                    <div className="relative aspect-video w-32 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                      {video.thumbnailUrl && (
                        <img
                          src={video.thumbnailUrl}
                          alt={video.tituloPersonalizado}
                          className="size-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play size={16} className="fill-white text-white" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-medium text-zinc-200">
                        {video.tituloPersonalizado}
                      </h4>
                      <p className="text-xs text-zinc-500">{video.canalNombre}</p>
                    </div>
                    {video.resumen && (
                      <p className="hidden max-w-xs truncate text-xs text-zinc-600 lg:block">
                        {video.resumen}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
