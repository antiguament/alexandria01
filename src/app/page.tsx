"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Play, Loader2, TrendingUp, Award, Shield } from "lucide-react";

interface VideoPreview {
  id: number;
  youtubeId: string;
  tituloPersonalizado: string;
  thumbnailUrl: string;
  canalNombre: string;
}

export default function LandingPage() {
  const [demoVideos, setDemoVideos] = useState<VideoPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rutas")
      .then((res) => res.json())
      .then((rutas: { modulos?: { videos?: VideoPreview[] }[] }[]) => {
        const videos: VideoPreview[] = [];
        for (const ruta of rutas) {
          for (const mod of ruta.modulos || []) {
            for (const v of mod.videos || []) {
              videos.push(v);
              if (videos.length >= 4) break;
            }
            if (videos.length >= 4) break;
          }
          if (videos.length >= 4) break;
        }
        setDemoVideos(videos);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-16 pb-16">
      <section className="pt-12 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-indigo-600">
          <BookOpen size={32} className="text-white" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
          Alexandria
        </h1>
        <p className="mt-3 text-lg text-zinc-500">
          La biblioteca exclusiva de alto rendimiento
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-600">
          Contenido curado de YouTube organizado en rutas paso a paso.
          Cada video desbloquea conceptos y puntos de cualificación.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/auth/register"
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500"
          >
            Comenzar gratis
          </Link>
          <Link
            href="/auth/signin"
            className="rounded-xl border border-zinc-800 px-6 py-3 text-sm font-medium text-zinc-400 transition-all hover:border-zinc-700 hover:text-zinc-200"
          >
            Iniciar sesión
          </Link>
        </div>
      </section>

      {!loading && demoVideos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-300">Videos de ejemplo</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {demoVideos.map((v) => (
              <a
                key={v.id}
                href={`https://youtube.com/watch?v=${v.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50"
              >
                <div className="aspect-video overflow-hidden bg-zinc-800">
                  <img
                    src={v.thumbnailUrl}
                    alt={v.tituloPersonalizado}
                    className="size-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <Play size={28} className="text-white" />
                  </div>
                </div>
                <div className="p-2.5">
                  <p className="line-clamp-2 text-xs font-medium text-zinc-300">
                    {v.tituloPersonalizado}
                  </p>
                  <p className="mt-1 text-[10px] text-zinc-600">{v.canalNombre}</p>
                </div>
              </a>
            ))}
          </div>
          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 size={24} className="animate-spin text-zinc-600" />
            </div>
          )}
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
          <TrendingUp size={24} className="mb-3 text-indigo-400" />
          <h3 className="text-sm font-semibold text-zinc-200">Rutas curadas</h3>
          <p className="mt-1 text-xs text-zinc-500">
            30 rutas de aprendizaje en 5 círculos de conocimiento
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
          <Award size={24} className="mb-3 text-indigo-400" />
          <h3 className="text-sm font-semibold text-zinc-200">Gana puntos</h3>
          <p className="mt-1 text-xs text-zinc-500">
            Cada video completado desbloquea conceptos y subes de nivel
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
          <Shield size={24} className="mb-3 text-indigo-400" />
          <h3 className="text-sm font-semibold text-zinc-200">Sin distracciones</h3>
          <p className="mt-1 text-xs text-zinc-500">
            Solo el contenido que necesitas, sin algoritmos ni recomendaciones
          </p>
        </div>
      </section>

      <section className="text-center">
        <p className="text-sm text-zinc-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/auth/signin" className="text-indigo-400 hover:text-indigo-300">
            Inicia sesión
          </Link>
        </p>
      </section>
    </div>
  );
}
