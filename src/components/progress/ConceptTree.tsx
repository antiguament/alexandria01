"use client";

import { motion } from "framer-motion";

interface ConceptItem {
  id: number;
  name: string;
  points: number;
  unlocked: boolean;
}

interface ConceptTreeProps {
  concepts: ConceptItem[];
}

export function ConceptTree({ concepts }: ConceptTreeProps) {
  const unlockedCount = concepts.filter((c) => c.unlocked).length;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-200">Árbol de Conceptos</h3>
        <span className="text-xs text-zinc-500">
          {unlockedCount} / {concepts.length} adquiridos
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {concepts.map((concept, i) => (
          <motion.div
            key={concept.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
              concept.unlocked
                ? "border border-emerald-700/40 bg-emerald-900/30 text-emerald-300"
                : "border border-zinc-700/30 bg-zinc-800/50 text-zinc-600"
            }`}
          >
            <span className={concept.unlocked ? "" : "opacity-30"}>
              {concept.unlocked ? "✅" : "🔲"}
            </span>
            {concept.name}
            <span
              className={
                concept.unlocked ? "text-emerald-500" : "text-zinc-700"
              }
            >
              +{concept.points} pts
            </span>
          </motion.div>
        ))}
      </div>

      {concepts.length === 0 && (
        <p className="text-center text-sm text-zinc-600">
          No hay conceptos disponibles todavía
        </p>
      )}
    </div>
  );
}
