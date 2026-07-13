"use client";

import { Search, X } from "lucide-react";
import { useRef } from "react";

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categorias: { id: number; nombre: string; icono: string; color: string }[];
  selectedCategoria: string | null;
  onCategoriaChange: (categoria: string | null) => void;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  categorias,
  selectedCategoria,
  onCategoriaChange,
}: FilterBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar rutas, videos, temas..."
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 py-3 pl-11 pr-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
        />
        {searchQuery && (
          <button
            onClick={() => {
              onSearchChange("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-500 hover:text-zinc-300"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onCategoriaChange(null)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
            selectedCategoria === null
              ? "bg-indigo-600 text-white"
              : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
          }`}
        >
          Todas
        </button>
        {categorias.map((cat) => (
          <button
            key={cat.id}
            onClick={() =>
              onCategoriaChange(
                selectedCategoria === cat.nombre ? null : cat.nombre
              )
            }
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              selectedCategoria === cat.nombre
                ? "bg-indigo-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
            }`}
          >
            {cat.nombre}
          </button>
        ))}
      </div>
    </div>
  );
}
