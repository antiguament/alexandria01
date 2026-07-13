"use client";

import { useState, useCallback } from "react";
import { VideoSearch } from "@/components/admin/VideoSearch";
import { AddVideoModal } from "@/components/admin/AddVideoModal";
import { RutasManager } from "@/components/admin/RutasManager";
import { VideosManager } from "@/components/admin/VideosManager";
import { LayoutDashboard, ListVideo, Search, RefreshCw, Monitor } from "lucide-react";
import Link from "next/link";

type Tab = "rutas" | "videos" | "buscar";

interface YouTubeResult {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("buscar");
  const [selectedVideo, setSelectedVideo] = useState<YouTubeResult | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "rutas", label: "Rutas", icon: <LayoutDashboard size={16} /> },
    { id: "videos", label: "Videos", icon: <ListVideo size={16} /> },
    { id: "buscar", label: "Buscar en YouTube", icon: <Search size={16} /> },
  ];

  const handleSaved = useCallback(() => {
    setSelectedVideo(null);
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Gestión de Biblioteca</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Gestiona rutas, módulos y videos de la biblioteca.
          </p>
        </div>
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-1.5 rounded-lg border border-zinc-700/50 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200"
        >
          <Monitor size={14} />
          Panel de curaduría
        </Link>
      </div>

      <div className="flex gap-1 rounded-lg bg-zinc-900 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "buscar" && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="mb-4 text-base font-semibold text-zinc-200">
            Buscar videos en YouTube
          </h2>
          <VideoSearch
            onSelect={(video) => setSelectedVideo(video)}
          />
        </div>
      )}

      {activeTab === "rutas" && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="mb-4 text-base font-semibold text-zinc-200">
            Rutas de aprendizaje
          </h2>
          <RutasManager />
        </div>
      )}

      {activeTab === "videos" && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="mb-4 text-base font-semibold text-zinc-200">
            Videos en biblioteca
          </h2>
          <VideosManager key={refreshKey} />
        </div>
      )}

      {selectedVideo && (
        <AddVideoModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
