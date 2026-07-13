"use client";

import Link from "next/link";
import { COLUMN_ICONS } from "./columnIcons";

interface ColumnaData {
  id: number;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
  slug: string;
  totalVideos: number;
}

export function KnowledgeGrid({ columnas }: { columnas: ColumnaData[] }) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-white">
        Explorar Columnas de Conocimiento
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {columnas.map((col) => (
          <Link
            key={col.id}
            href={`/ruta/${col.slug}`}
            className="group relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-[#16162a] p-4 transition-all hover:border-zinc-700 hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
          >
            <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-zinc-800/60 text-zinc-100 transition-all group-hover:scale-110 group-hover:text-[#FFD600]">
              {COLUMN_ICONS[col.nombre] ?? <span className="text-lg">{col.icono}</span>}
            </div>
            <h3 className="mb-1 text-sm font-bold text-white">{col.nombre}</h3>
            <p className="mb-3 text-[11px] leading-tight text-zinc-500 line-clamp-2">
              {col.descripcion}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-[#FFD600]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FFD600]">
                {col.totalVideos} videos
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
