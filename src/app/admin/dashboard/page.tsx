"use client";

import { useState, useCallback } from "react";
import { VideoSearch } from "@/components/admin/VideoSearch";
import { VideoInjector } from "@/components/admin/VideoInjector";
import { DynamicMissionGenerator } from "@/components/admin/DynamicMissionGenerator";
import { Monitor, Settings } from "lucide-react";
import Link from "next/link";

interface YouTubeResult {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
}

export default function AdminDashboardPage() {
  const [selectedVideo, setSelectedVideo] = useState<YouTubeResult | null>(null);
  const [searchTrigger, setSearchTrigger] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSaved = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleTriggerSearch = useCallback((query: string) => {
    setSearchTrigger(query);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">
            ⚡ Panel de Curaduría
          </h1>
          <p className="text-xs text-zinc-500">
            Busca, procesa y publica videos en segundos
          </p>
        </div>
        <Link
          href="/admin"
          className="flex items-center gap-1.5 rounded-lg border border-zinc-700/50 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200"
        >
          <Settings size={14} />
          Gestión
        </Link>
      </div>

      <DynamicMissionGenerator onTriggerSearch={handleTriggerSearch} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Monitor size={16} className="text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                🛰️ Radar Infinito
              </h2>
            </div>
            <VideoSearch
              key={refreshKey}
              onSelect={(video) => setSelectedVideo(video)}
              variant="inject"
              triggerSearch={searchTrigger}
            />
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <VideoInjector
              video={selectedVideo}
              onClear={() => setSelectedVideo(null)}
              onSaved={handleSaved}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
