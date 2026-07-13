"use client";

import { motion } from "framer-motion";

interface LevelIndicatorProps {
  level: number;
  totalPoints: number;
  pointsToNext: number;
}

const LEVEL_TITLES = [
  "Buscador Novato",
  "Explorador Curioso",
  "Aprendiz Constante",
  "Magnate Iniciado",
  "Estratega Analítico",
  "Maestro del Conocimiento",
  "Visionario Táctico",
  "Arquitecto de Sabiduría",
  "Guía Iluminado",
  "Alexandria Viva",
];

export function LevelIndicator({ level, totalPoints, pointsToNext }: LevelIndicatorProps) {
  const title =
    level <= LEVEL_TITLES.length
      ? LEVEL_TITLES[level - 1]
      : "Leyenda Suprema";

  const progress = pointsToNext > 0 ? (totalPoints % 1000) / 10 : 100;

  return (
    <div className="rounded-xl border border-indigo-800/30 bg-gradient-to-br from-indigo-950/30 to-zinc-900/50 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
            Nivel {level}
          </p>
          <h2 className="mt-1 text-xl font-bold text-zinc-100">{title}</h2>
        </div>
        <motion.div
          key={level}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex size-14 items-center justify-center rounded-full bg-indigo-600/20 text-2xl font-bold text-indigo-400"
        >
          {level}
        </motion.div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{totalPoints.toLocaleString()} pts</span>
          <span>
            {(level * 1000).toLocaleString()} pts → Nivel {level + 1}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500"
          />
        </div>
      </div>
    </div>
  );
}
