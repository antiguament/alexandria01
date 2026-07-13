"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, ChevronLeft, Play, Layers, Star, Award, TrendingUp } from "lucide-react";
import { LevelIndicator } from "@/components/progress/LevelIndicator";
import { CategoryProgress } from "@/components/progress/CategoryProgress";
import { ConceptTree } from "@/components/progress/ConceptTree";

interface StatsData {
  totalPoints: number;
  level: number;
  videosCompleted: number;
}

interface CategoryProgressItem {
  categoriaId: number;
  nombre: string;
  icono: string;
  color: string;
  totalVideos: number;
  videosCompletados: number;
  porcentaje: number;
}

interface ConceptItem {
  id: number;
  name: string;
  points: number;
  unlocked: boolean;
}

interface ProgressData {
  stats: StatsData;
  totalVideos: number;
  totalConcepts: number;
  categoryProgress: CategoryProgressItem[];
}

export default function MiProgresoPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [concepts, setConcepts] = useState<ConceptItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/progress").then((r) => r.json()),
      fetch("/api/progress/concepts").then((r) => r.json()),
    ])
      .then(([progressData, conceptsData]) => {
        setData(progressData);
        setConcepts(conceptsData.tree ?? []);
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

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
        <Award size={40} className="mb-3 text-zinc-700" />
        <p className="text-lg font-semibold text-zinc-300">Error al cargar progreso</p>
        <Link href="/" className="mt-2 text-sm text-[#FFD600]">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const pointsToNext = (data.stats.level * 1000) - data.stats.totalPoints;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24">
      <Link
        href="/dashboard"
        className="flex items-center gap-1.5 text-xs text-zinc-600 transition-colors hover:text-zinc-400"
      >
        <ChevronLeft size={14} />
        Inicio
      </Link>

      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20">
          <TrendingUp size={22} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Mi Progreso</h1>
          <p className="text-xs text-zinc-500">Tu inventario de conocimiento finito</p>
        </div>
      </div>

      <LevelIndicator
        level={data.stats.level}
        totalPoints={data.stats.totalPoints}
        pointsToNext={pointsToNext}
      />

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
          <Play size={20} className="mx-auto mb-2 text-emerald-400" />
          <p className="mt-1 text-2xl font-bold text-white">
            {data.stats.videosCompleted}
          </p>
          <p className="text-xs text-zinc-500">Vistos</p>
        </div>
        <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
          <Layers size={20} className="mx-auto mb-2 text-sky-400" />
          <p className="mt-1 text-2xl font-bold text-white">
            {data.totalVideos}
          </p>
          <p className="text-xs text-zinc-500">Disponibles</p>
        </div>
        <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
          <Star size={20} className="mx-auto mb-2 text-[#FFD600]" />
          <p className="mt-1 text-2xl font-bold text-white">
            {data.totalConcepts}
          </p>
          <p className="text-xs text-zinc-500">Conceptos</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Progreso por categoría
        </h2>
        <div className="space-y-2">
          {data.categoryProgress
            .filter((c) => c.totalVideos > 0)
            .sort((a, b) => b.porcentaje - a.porcentaje)
            .map((cat) => (
              <CategoryProgress key={cat.categoriaId} {...cat} />
            ))}
        </div>
      </section>

      <ConceptTree concepts={concepts} />
    </div>
  );
}
