"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Play, User, Crown } from "lucide-react";
import Link from "next/link";
import type { ChatMessage } from "@/types/chat";

interface ChatWindowProps {
  messages: ChatMessage[]
  onSend: (message: string) => void
  loading: boolean
  onClear?: () => void
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function VideoCard({ video }: { video: NonNullable<ChatMessage["video"]> }) {
  return (
    <Link
      href={`/video/${video.id}`}
      className="mt-2 flex w-full max-w-md overflow-hidden rounded-xl border border-zinc-700/40 bg-zinc-800/50 transition-all hover:border-[#FFD600]/30 hover:bg-zinc-800"
    >
      <div className="relative w-36 shrink-0 overflow-hidden bg-zinc-800">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.tituloPersonalizado}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-zinc-600">
            <Play size={24} />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/40">
          <div className="flex size-10 items-center justify-center rounded-full bg-[#FFD600]/80">
            <Play size={18} className="ml-0.5 fill-black text-black" />
          </div>
        </div>
        {video.duracion > 0 && (
          <div className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-zinc-300">
            {formatDuration(video.duracion)}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-1 p-3">
        <h4 className="line-champ-2 text-sm font-medium leading-tight text-zinc-100">
          {video.tituloPersonalizado}
        </h4>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <User size={11} />
          <span className="truncate">{video.canalNombre}</span>
        </div>
      </div>
    </Link>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5 px-4 py-2">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFD600]/15 ring-1 ring-[#FFD600]/30">
        <Crown size={14} className="text-[#FFD600]" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl bg-zinc-800/80 px-4 py-3 ring-1 ring-zinc-700/30">
        <span className="typing-dot inline-block size-2 rounded-full bg-zinc-500" />
        <span className="typing-dot inline-block size-2 rounded-full bg-zinc-500" />
        <span className="typing-dot inline-block size-2 rounded-full bg-zinc-500" />
      </div>
    </div>
  );
}

export function ChatWindow({ messages, onSend, loading, onClear }: ChatWindowProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = () => {
    if (!input.trim() || loading) return;
    onSend(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isFirstMessage =
    messages.length === 0 ||
    (messages.length === 1 && messages[0]?.role === "assistant");

  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col">
      <div className="flex-1 overflow-y-auto scrollbar-chat chat-safe-bottom">
        <div className="space-y-1 py-4">
          {isFirstMessage && (
            <div className="animate-fade-in-up space-y-2 px-4 pb-4 pt-8 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#FFD600]/10 ring-1 ring-[#FFD600]/20">
                <Crown size={28} className="text-[#FFD600]" />
              </div>
              <h2 className="text-xl font-bold text-white">
                Asistente Alexandria
              </h2>
              <p className="mx-auto max-w-sm text-sm text-zinc-500">
                Pregúntame sobre videos, rutas, o temas específicos de la plataforma.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id}>
              <div className="animate-fade-in-up flex items-start gap-2.5 px-4 py-2">
                {msg.role === "assistant" && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFD600]/15 ring-1 ring-[#FFD600]/30">
                    <Crown size={14} className="text-[#FFD600]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[75%] ${
                    msg.role === "user"
                      ? "ml-auto bg-[#FFD600] text-black"
                      : "bg-zinc-800/80 text-zinc-200 ring-1 ring-zinc-700/30"
                  }`}
                >
                  <>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {msg.content}
                    </p>
                    {msg.video && <VideoCard video={msg.video} />}
                  </>
                </div>

                {msg.role === "user" && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 ring-1 ring-zinc-700/50">
                    <User size={14} className="text-zinc-400" />
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-zinc-800/30 bg-[#0a0a0f]/90 backdrop-blur-xl">
        <div className="flex items-end gap-2 px-4 py-3">
          {messages.length > 0 && onClear && (
            <button
              onClick={onClear}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-zinc-700/40 bg-zinc-800/60 text-zinc-500 transition-all hover:border-red-800/40 hover:bg-red-950/20 hover:text-red-400"
              title="Limpiar chat"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          )}
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe un mensaje..."
              disabled={loading}
              className="w-full rounded-2xl border border-zinc-700/40 bg-zinc-800/80 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all focus:border-[#FFD600]/50 focus:ring-1 focus:ring-[#FFD600]/30 disabled:opacity-50"
            />
          </div>

          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FFD600] text-black shadow-lg shadow-[#FFD600]/20 transition-all hover:bg-[#FFE44D] disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 px-3 pb-2">
          {[
            { label: "🧠 Mentalidad", q: "Explícame la psicología de la abundancia" },
            { label: "🧬 Biohacking", q: "Cómo mejorar mi sueño y energía" },
            { label: "🌍 Inglés", q: "Muéstrame un video sobre inglés básico" },
            { label: "🎙️ Persuasión", q: "Quiero aprender oratoria y carisma" },
            { label: "⚛️ Energías", q: "Energía solar para principiantes" },
            { label: "🚗 Autos", q: "Recomiéndame autos eléctricos" },
            { label: "₿ Finanzas", q: "Qué es blockchain y cripto" },
            { label: "🤖 IA", q: "Cómo usar prompts de IA" },
            { label: "🌿 Naturaleza", q: "Documentales de naturaleza 4K" },
          ].map((s) => (
            <button
              key={s.label}
              onClick={() => onSend(s.q)}
              className="rounded-full border border-[#FFD600]/15 bg-[#FFD600]/5 px-3 py-1 text-[10px] text-[#FFD600]/70 transition-all hover:bg-[#FFD600]/15 hover:text-[#FFD600]"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
