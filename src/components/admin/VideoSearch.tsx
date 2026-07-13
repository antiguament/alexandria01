"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, Plus, Eye, ThumbsUp, MessageSquare, TrendingUp, Send } from "lucide-react";

interface CuratedResult {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
  stats: {
    viewCount: number;
    likeCount: number;
    commentCount?: number;
  };
  ratios: {
    likeRatio: number | null;
    commentRatio: number | null;
    finalScore: number | null;
  };
  language: string;
}

interface VideoSearchProps {
  onSelect: (video: CuratedResult) => void;
  variant?: "modal" | "inject";
  triggerSearch?: string;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const langMeta: Record<string, { label: string; flag: string; color: string }> = {
  en: { label: "EN", flag: "🇬🇧", color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
  de: { label: "DE", flag: "🇩🇪", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
  ja: { label: "JA", flag: "🇯🇵", color: "text-red-400 bg-red-500/10 border-red-500/30" },
};

export function VideoSearch({ onSelect, variant = "modal", triggerSearch }: VideoSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CuratedResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<string>("viewCount");

  const prevTrigger = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (triggerSearch && triggerSearch !== prevTrigger.current) {
      prevTrigger.current = triggerSearch;
      setQuery(triggerSearch);
      const timer = setTimeout(() => {
        setLoading(true);
        setError("");
        fetch(`/api/admin/search-youtube?q=${encodeURIComponent(triggerSearch)}&order=${order}`)
          .then((r) => r.json())
          .then((data) => {
            if (Array.isArray(data)) setResults(data);
            else { setError(data.error || "Error"); setResults([]); }
          })
          .catch(() => setError("Error de conexión"))
          .finally(() => setLoading(false));
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [triggerSearch, order]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/search-youtube?q=${encodeURIComponent(query)}&order=${order}`
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setResults(data);
      } else {
        setError(data.error || "Error al buscar");
        setResults([]);
      }
    } catch (err) {
      console.error(err);
      setError("Error de conexión. Verifica tu conexión a internet.");
    } finally {
      setLoading(false);
    }
  };

  const displayedResults = results;
  const maxScore = displayedResults.length > 0 ? Math.max(...displayedResults.map((r) => r.ratios.finalScore ?? 0)) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Buscar joyas ocultas en EN, DE, JA..."
            className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            Buscar
          </button>
        </div>
        <select
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-indigo-500/50"
        >
          <option value="viewCount">Más vistos</option>
          <option value="rating">Mejor calificados</option>
          <option value="relevance">Relevancia</option>
          <option value="date">Más recientes</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-900/40 bg-red-950/20 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {displayedResults.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>{displayedResults.length} videos curados por Alexandria V1</span>
            <span className="flex items-center gap-1">
              <TrendingUp size={12} />
              Ordenado por vistas
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {displayedResults.map((item) => {
              const meta = langMeta[item.language] ?? { label: item.language.toUpperCase(), flag: "", color: "text-zinc-400 bg-zinc-500/10 border-zinc-500/30" };
              const scoreBar = item.ratios.finalScore !== null ? Math.min((item.ratios.finalScore / maxScore) * 100, 100) : 0;

              return (
                <div
                  key={`${item.language}-${item.youtubeId}`}
                  className="group relative overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/80 transition-all hover:border-indigo-500/50"
                >
                  <div className="relative aspect-video overflow-hidden bg-zinc-800">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.titulo}
                      className="size-full object-cover"
                    />
                    <span
                      className={`absolute left-2 top-2 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${meta.color}`}
                    >
                      {meta.flag} {meta.label}
                    </span>
                    <div
                      className="absolute bottom-0 left-0 h-1 bg-indigo-500 transition-all"
                      style={{ width: `${scoreBar}%` }}
                    />
                  </div>

                  <div className="space-y-2 p-3">
                    <h4 className="line-clamp-2 text-sm font-medium text-zinc-200">
                      {item.titulo}
                    </h4>
                    <p className="text-xs text-zinc-500">{item.canalNombre}</p>

                    <div className="flex items-center gap-3 text-[11px] text-zinc-600">
                      <span className="flex items-center gap-1">
                        <Eye size={12} />
                        {formatCount(item.stats.viewCount)}
                      </span>
                      {item.stats.likeCount > 0 && (
                        <span className="flex items-center gap-1">
                          <ThumbsUp size={12} />
                          {formatCount(item.stats.likeCount)}
                        </span>
                      )}
                      {(item.stats.commentCount ?? 0) > 0 && (
                        <span className="flex items-center gap-1">
                          <MessageSquare size={12} />
                          {formatCount(item.stats.commentCount!)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 rounded-md bg-zinc-800/50 px-2.5 py-1.5">
                      <div className="flex items-center gap-1 text-[11px] text-emerald-400">
                        <Eye size={11} />
                        {formatCount(item.stats.viewCount)} vistas
                      </div>
                      <div className="text-[11px] text-zinc-600">·</div>
                      <div className="text-[11px] text-zinc-500">
                        {item.canalNombre}
                      </div>
                      <div className="ml-auto text-xs font-semibold text-indigo-400">
                        {item.ratios.finalScore !== null ? formatCount(item.ratios.finalScore) : "—"}
                      </div>
                    </div>
                  </div>

                  {variant === "inject" ? (
                    <button
                      onClick={() => onSelect(item)}
                      className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-700/40 bg-indigo-600/20 px-3 py-2 text-xs font-medium text-indigo-300 transition-all hover:bg-indigo-600/30 hover:text-indigo-200"
                    >
                      <Send size={14} /> Enviar al Inyector
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelect(item)}
                      className="absolute right-2 top-10 flex size-8 items-center justify-center rounded-full bg-indigo-600 text-white opacity-0 transition-all group-hover:opacity-100"
                    >
                      <Plus size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
