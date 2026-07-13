"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Star, Play, Layers, Sparkles, Clock, TrendingUp } from "lucide-react";
import { LevelIndicator } from "@/components/progress/LevelIndicator";
import { ConceptTree } from "@/components/progress/ConceptTree";
import { NextStepCard } from "@/components/dashboard/NextStepCard";

interface StatsData {
  totalPoints: number;
  level: number;
  videosCompleted: number;
}

interface ConceptItem {
  id: number;
  name: string;
  points: number;
  unlocked: boolean;
}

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

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [concepts, setConcepts] = useState<ConceptItem[]>([]);
  const [nextStep, setNextStep] = useState<NextStepData | null>(null);
  const [totalVideos, setTotalVideos] = useState(0);
  const [totalConcepts, setTotalConcepts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"concepts" | "stats">("concepts");

  useEffect(() => {
    Promise.all([
      fetch("/api/progress").then((r) => r.json()),
      fetch("/api/progress/concepts").then((r) => r.json()),
      fetch("/api/user/next-step").then((r) => r.json()),
    ])
      .then(([progressData, conceptsData, nextStepData]) => {
        setStats(progressData.stats);
        setTotalVideos(progressData.totalVideos);
        setTotalConcepts(progressData.totalConcepts);
        setConcepts(conceptsData.tree ?? []);
        setNextStep(nextStepData);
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

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
        <Star size={40} className="mb-3 text-[#FFD600]/30" />
        <p className="text-lg font-semibold text-zinc-300">Bienvenido a Alexandria</p>
        <p className="mt-1 text-sm text-zinc-600">
          Explora las rutas de aprendizaje para empezar
        </p>
      </div>
    );
  }

  const pointsToNext = (stats.level * 1000) - stats.totalPoints;
  const name = session?.user?.name || session?.user?.email?.split("@")[0] || "Estudiante";

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FFD600]/10 ring-1 ring-[#FFD600]/20">
          <Star size={22} className="text-[#FFD600]" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Hola, {name}</h1>
          <p className="text-xs text-zinc-500">Tu viaje de conocimiento continúa</p>
        </div>
      </div>

      <LevelIndicator
        level={stats.level}
        totalPoints={stats.totalPoints}
        pointsToNext={pointsToNext}
      />

      <NextStepCard data={nextStep} loading={false} />

      <div className="space-y-3">
        <div className="flex gap-1.5 rounded-2xl bg-[#16162a] p-1.5 ring-1 ring-zinc-800/50">
          <button
            onClick={() => setActiveTab("concepts")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === "concepts"
                ? "bg-[#FFD600] text-black shadow-lg shadow-[#FFD600]/20"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Sparkles size={15} />
            Medallero
          </button>
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === "stats"
                ? "bg-[#FFD600] text-black shadow-lg shadow-[#FFD600]/20"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <TrendingUp size={15} />
            Estadísticas
          </button>
        </div>

        {activeTab === "concepts" ? (
          <ConceptTree concepts={concepts} />
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
              <Play size={20} className="mx-auto mb-2 text-emerald-400" />
              <p className="text-2xl font-bold text-white">
                {stats.videosCompleted}
              </p>
              <p className="text-xs text-zinc-500">Vistos</p>
              <p className="text-[10px] text-zinc-600">de {totalVideos}</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
              <Clock size={20} className="mx-auto mb-2 text-sky-400" />
              <p className="text-2xl font-bold text-white">
                ~{Math.round(stats.videosCompleted * 12)} min
              </p>
              <p className="text-xs text-zinc-500">Tiempo</p>
              <p className="text-[10px] text-zinc-600">estimado</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/50 bg-[#16162a] p-4 text-center transition-all hover:border-zinc-700">
              <Layers size={20} className="mx-auto mb-2 text-[#FFD600]" />
              <p className="text-2xl font-bold text-white">
                {concepts.filter((c) => c.unlocked).length}
              </p>
              <p className="text-xs text-zinc-500">Conceptos</p>
              <p className="text-[10px] text-zinc-600">de {totalConcepts}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
