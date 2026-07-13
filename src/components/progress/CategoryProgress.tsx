"use client";

import { motion } from "framer-motion";

interface CategoryProgressProps {
  icono: string;
  nombre: string;
  color: string;
  totalVideos: number;
  videosCompletados: number;
  porcentaje: number;
}

export function CategoryProgress({
  icono,
  nombre,
  color,
  totalVideos,
  videosCompletados,
  porcentaje,
}: CategoryProgressProps) {
  return (
    <div className="group rounded-lg border border-zinc-800/60 bg-zinc-900/40 p-3 transition-all hover:border-zinc-700/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="flex size-8 items-center justify-center rounded-lg text-sm"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {icono === "brain" && "🧠"}
            {icono === "globe" && "🌐"}
            {icono === "zap" && "⚡"}
            {icono === "bitcoin" && "₿"}
            {icono === "sparkles" && "✨"}
            {icono === "diamond" && "💎"}
            {icono === "heart-pulse" && "💓"}
            {icono === "timer" && "⏱️"}
            {icono === "shield" && "🛡️"}
            {icono === "book-open" && "📖"}
            {icono === "mic-2" && "🎤"}
            {icono === "users" && "👥"}
            {icono === "pen-tool" && "✒️"}
            {icono === "book-type" && "📘"}
            {icono === "book-marked" && "📚"}
            {icono === "sun" && "☀️"}
            {icono === "car" && "🚗"}
            {icono === "home" && "🏠"}
            {icono === "cpu" && "💻"}
            {icono === "tree-pine" && "🌲"}
            {icono === "trending-up" && "📈"}
            {icono === "building" && "🏢"}
            {icono === "shield-check" && "✅"}
            {icono === "crown" && "👑"}
            {icono === "mountain" && "⛰️"}
            {icono === "stars" && "🌟"}
            {icono === "smile-plus" && "😊"}
            {icono === "headphones" && "🎧"}
            {icono === "trophy" && "🏆"}
            {icono === "wand-2" && "🪄"}
            {(!icono || !["brain","globe","zap","bitcoin","sparkles","diamond","heart-pulse","timer","shield","book-open","mic-2","users","pen-tool","book-type","book-marked","sun","car","home","cpu","tree-pine","trending-up","building","shield-check","crown","mountain","stars","smile-plus","headphones","trophy","wand-2"].includes(icono)) && "📁"}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">{nombre}</p>
            <p className="text-xs text-zinc-600">
              {videosCompletados} / {totalVideos} videos
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold" style={{ color }}>{porcentaje}%</p>
        </div>
      </div>

      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${porcentaje}%` }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
