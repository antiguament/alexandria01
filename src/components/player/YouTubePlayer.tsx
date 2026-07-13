"use client";

import { useEffect, useRef, useState, startTransition } from "react";

interface YouTubePlayerProps {
  youtubeId: string;
  titulo: string;
  videoId: number;
  onComplete?: (concepts: { name: string; points: number }[]) => void;
}

interface ConceptData {
  name: string;
  points: number;
}

declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          height?: string;
          width?: string;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: { getDuration: () => number } }) => void;
            onStateChange?: (event: { data: number; target: { getCurrentTime: () => number; getDuration: () => number } }) => void;
          };
        }
      ) => void;
      PlayerState: { PLAYING: number; ENDED: number };
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

export function YouTubePlayer({ youtubeId, titulo, videoId, onComplete }: YouTubePlayerProps) {
  const playerRef = useRef<{ getCurrentTime: () => number; getDuration: () => number } | null>(null);
  const completedRef = useRef(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusRef = useRef<"idle" | "watching" | "completing" | "completed" | "error">("idle");
  const [status, setStatus] = useState<"idle" | "watching" | "completing" | "completed" | "error">("idle");
  const [lastConcepts, setLastConcepts] = useState<ConceptData[]>([]);
  const onCompleteRef = useRef(onComplete);
  const videoIdRef = useRef(videoId);

  const startPolling = useRef((player: { getCurrentTime: () => number; getDuration: () => number }) => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = setInterval(async () => {
      try {
        const current = player.getCurrentTime();
        const duration = player.getDuration();
        if (duration > 0 && current / duration >= 0.9 && !completedRef.current) {
          completedRef.current = true;
          statusRef.current = "completing";
          setStatus("completing");
          if (pollingRef.current) clearInterval(pollingRef.current);
          try {
            const res = await fetch("/api/progress/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ videoId: videoIdRef.current }),
            });
            const data = await res.json();
            if (data.completed && data.concepts?.length > 0) {
              setLastConcepts(data.concepts);
              statusRef.current = "completed";
              setStatus("completed");
              onCompleteRef.current?.(data.concepts);
            } else if (data.alreadyCompleted) {
              statusRef.current = "completed";
              setStatus("completed");
            } else {
              statusRef.current = "completed";
              setStatus("completed");
            }
          } catch {
            statusRef.current = "error";
            setStatus("error");
          }
        }
      } catch {
        if (pollingRef.current) clearInterval(pollingRef.current);
      }
    }, 2000);
  });

  useEffect(() => {
    completedRef.current = false;
    statusRef.current = "idle";

    const loadAPI = () => {
      if (window.YT) {
        createPlayer();
        return;
      }
      window.onYouTubeIframeAPIReady = createPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    };

    const createPlayer = () => {
      new window.YT.Player("yt-player-" + youtubeId, {
        videoId: youtubeId,
        playerVars: {
          autoplay: 1,
          mute: 1,
          rel: 0,
          cc_load_policy: 1,
          cc_lang_pref: "es",
          hl: "es",
        },
        events: {
          onReady: (event) => {
            const player = event.target as unknown as { getCurrentTime: () => number; getDuration: () => number };
            playerRef.current = player;
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              statusRef.current = "watching";
              setStatus("watching");
              const player = event.target as unknown as { getCurrentTime: () => number; getDuration: () => number };
              startPolling.current(player);
            }
          },
        },
      });
    };

    loadAPI();
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [youtubeId, videoId]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    videoIdRef.current = videoId;
  }, [onComplete, videoId]);

  useEffect(() => {
    startTransition(() => {
      setStatus("idle");
      setLastConcepts([]);
    });
  }, [youtubeId]);

  return (
    <div className="relative">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-900">
        <div id={"yt-player-" + youtubeId} className="absolute inset-0 size-full" />
      </div>

      {status === "completed" && lastConcepts.length > 0 && (
        <div className="mt-4 animate-in slide-in-from-bottom-4 rounded-xl border border-emerald-800/40 bg-emerald-950/20 p-4 fade-in duration-300">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-lg">🎉</span>
            <p className="text-sm font-semibold text-emerald-300">¡Video completado!</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lastConcepts.map((c, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-700/40 bg-emerald-900/30 px-3 py-1 text-xs font-medium text-emerald-300"
              >
                {c.name}
                <span className="text-emerald-500">+{c.points} pts</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {status === "completing" && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-indigo-800/40 bg-indigo-950/20 px-4 py-3">
          <div className="size-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          <span className="text-sm text-indigo-300">Guardando progreso...</span>
        </div>
      )}
    </div>
  );
}
