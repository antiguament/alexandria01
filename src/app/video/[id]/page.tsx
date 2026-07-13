"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  ChevronLeft,
  User,
  ExternalLink,
  FileText,
  Bookmark,
  Play,
  Languages,
  Award,
  Sparkles,
} from "lucide-react";
import { YouTubePlayer } from "@/components/player/YouTubePlayer";

interface Video {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  resumen: string | null;
  notasTecnicas: string | null;
  canalNombre: string;
  canalUrl: string;
  duracion: number;
  modulo: {
    id: number;
    titulo: string;
    ruta: {
      id: number;
      titulo: string;
      slug: string;
      modulos: {
        id: number;
        titulo: string;
        videos: {
          id: number;
          youtubeId: string;
          tituloPersonalizado: string;
          thumbnailUrl: string;
          duracion: number;
        }[];
      }[];
    };
  };
}

export default function VideoPage() {
  const params = useParams();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [translation, setTranslation] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState(false);
  const [concepts, setConcepts] = useState<{ name: string; points: number }[]>([]);
  const [showConcepts, setShowConcepts] = useState(false);

  const handleComplete = (newConcepts: { name: string; points: number }[]) => {
    setConcepts(newConcepts);
    setShowConcepts(true);
    setTimeout(() => setShowConcepts(false), 6000);
  };

  useEffect(() => {
    if (params.id) {
      fetch(`/api/videos/${params.id}`)
        .then((res) => res.json())
        .then((fetchedVideo) => {
          setVideo(fetchedVideo);
          if (fetchedVideo?.id) {
            fetch(`/api/video/${fetchedVideo.id}/translate`)
              .then((r) => (r.ok ? r.json() : null))
              .then((data) => {
                if (data?.translatedText) setTranslation(data.translatedText);
                else setTranslationError(true);
              })
              .catch(() => setTranslationError(true))
              .finally(() => setTranslating(false));
          }
        })
        .finally(() => setLoading(false));
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-zinc-600" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
        <p className="text-lg">Video no encontrado</p>
        <Link href="/" className="mt-2 text-sm text-indigo-400 hover:text-indigo-300">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const todosLosVideos = video.modulo.ruta.modulos.flatMap((m) => m.videos);
  const currentIdx = todosLosVideos.findIndex((v) => v.id === video.id);
  const prevVideo = currentIdx > 0 ? todosLosVideos[currentIdx - 1] : null;
  const nextVideo =
    currentIdx < todosLosVideos.length - 1
      ? todosLosVideos[currentIdx + 1]
      : null;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Link
          href={`/ruta/${video.modulo.ruta.slug}`}
          className="flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
        >
          <ChevronLeft size={16} />
          {video.modulo.ruta.titulo} — {video.modulo.titulo}
        </Link>

        <YouTubePlayer
          youtubeId={video.youtubeId}
          titulo={video.tituloPersonalizado}
          videoId={video.id}
          onComplete={handleComplete}
        />

        {showConcepts && concepts.length > 0 && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-bounce rounded-xl border border-emerald-800/50 bg-emerald-950/90 p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/20">
                <Award size={20} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-300">
                  ¡Conceptos desbloqueados!
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {concepts.map((c, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 text-xs text-emerald-400"
                    >
                      <Sparkles size={10} />
                      {c.name}
                      <span className="text-emerald-500">+{c.points} pts</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <h1 className="text-xl font-bold text-zinc-100">{video.tituloPersonalizado}</h1>
          <div className="mt-2 flex items-center gap-4 text-sm text-zinc-500">
            <a
              href={video.canalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-indigo-400 transition-colors hover:text-indigo-300"
            >
              <User size={14} />
              {video.canalNombre}
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {video.resumen && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-300">
              <FileText size={16} />
              Resumen
            </div>
            <p className="text-sm leading-relaxed text-zinc-400">{video.resumen}</p>
          </section>
        )}

        {video.notasTecnicas && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-300">
              <Bookmark size={16} />
              Notas Técnicas
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-zinc-400">
              {video.notasTecnicas.split("\n").map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        )}

        {translating && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-300">
              <Languages size={16} />
              Traduciendo con IA...
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-800" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-800" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-800" />
            </div>
          </section>
        )}

        {translation && !translating && (
          <section className="rounded-xl border border-indigo-900/30 bg-indigo-950/20 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-indigo-300">
              <Languages size={16} />
              Traducción IA — Alexandria Copilot
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-zinc-300">
              {translation.split("\n").filter(Boolean).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        )}

        {translationError && !translating && !translation && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Languages size={16} />
              Traducción no disponible para este video
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <h3 className="text-sm font-medium text-zinc-500">
          Lista de reproducción
        </h3>
        <div className="space-y-2">
          {prevVideo && (
            <Link
              href={`/video/${prevVideo.id}`}
              className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/30 p-3 transition-colors hover:border-zinc-700"
            >
              <ChevronLeft size={16} className="flex-shrink-0 text-zinc-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-zinc-500">Anterior</p>
                <p className="truncate text-sm text-zinc-300">
                  {prevVideo.tituloPersonalizado}
                </p>
              </div>
            </Link>
          )}

          {todosLosVideos.map((v, i) => (
            <Link
              key={v.id}
              href={`/video/${v.id}`}
              className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                v.id === video.id
                  ? "border-indigo-500/50 bg-indigo-950/30"
                  : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-700"
              }`}
            >
              <span
                className={`flex size-7 items-center justify-center rounded-full text-xs font-medium ${
                  v.id === video.id
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-800 text-zinc-500"
                }`}
              >
                {v.id === video.id ? (
                  <Play size={10} className="fill-white" />
                ) : (
                  i + 1
                )}
              </span>
              <div className="relative aspect-video w-16 flex-shrink-0 overflow-hidden rounded bg-zinc-800">
                <img
                  src={v.thumbnailUrl}
                  alt={v.tituloPersonalizado}
                  className="size-full object-cover"
                />
              </div>
              <p className="min-w-0 flex-1 truncate text-sm text-zinc-300">
                {v.tituloPersonalizado}
              </p>
            </Link>
          ))}

          {nextVideo && (
            <Link
              href={`/video/${nextVideo.id}`}
              className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/30 p-3 transition-colors hover:border-zinc-700"
            >
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-xs text-zinc-500">Siguiente</p>
                <p className="truncate text-sm text-zinc-300">
                  {nextVideo.tituloPersonalizado}
                </p>
              </div>
              <ChevronLeft size={16} className="flex-shrink-0 rotate-180 text-zinc-600" />
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
