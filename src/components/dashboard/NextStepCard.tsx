"use client";

import Link from "next/link";
import { Play, BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface NextStepData {
  type: "continue" | "next" | "done";
  videoId?: number;
  youtubeId?: string;
  titulo?: string;
  thumbnailUrl?: string;
  duracion?: number;
  moduloTitulo?: string;
  rutaTitulo?: string;
  rutaSlug?: string;
}

interface NextStepCardProps {
  data: NextStepData | null;
  loading: boolean;
}

export function NextStepCard({ data, loading }: NextStepCardProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-12">
        <Loader2 size={24} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  if (!data || data.type === "done") {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-center">
        <CheckCircle2 size={32} className="mx-auto mb-3 text-emerald-400" />
        <p className="text-sm font-medium text-zinc-300">
          ¡Has completado todos los videos disponibles!
        </p>
        <p className="mt-1 text-xs text-zinc-600">
          Vuelve pronto para nuevo contenido
        </p>
      </div>
    );
  }

  const isContinue = data.type === "continue";
  const videoPath = data.videoId ? `/video/${data.videoId}` : "#";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-xl border border-indigo-800/30 bg-gradient-to-br from-indigo-950/20 to-zinc-900/50"
    >
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2">
          {isContinue ? (
            <>
              <Play size={16} className="text-indigo-400" />
              <span className="text-xs font-medium uppercase tracking-wider text-indigo-400">
                Continuar estudiando
              </span>
            </>
          ) : (
            <>
              <BookOpen size={16} className="text-violet-400" />
              <span className="text-xs font-medium uppercase tracking-wider text-violet-400">
                Siguiente concepto
              </span>
            </>
          )}
        </div>

        <div className="flex gap-4">
          <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-800 sm:w-36">
            {data.thumbnailUrl && (
              <img
                src={data.thumbnailUrl}
                alt={data.titulo || ""}
                className="size-full object-cover"
              />
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <p className="text-sm font-medium text-zinc-200 line-clamp-2">
              {data.titulo}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {data.moduloTitulo}
            </p>
            {data.rutaSlug && (
              <Link
                href={`/ruta/${data.rutaSlug}`}
                className="mt-1 text-xs text-indigo-400 hover:text-indigo-300"
              >
                {data.rutaTitulo}
              </Link>
            )}
          </div>
        </div>

        <Link
          href={videoPath}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500"
        >
          {isContinue ? "Reanudar" : "Ver ahora"}
        </Link>
      </div>
    </motion.div>
  );
}
