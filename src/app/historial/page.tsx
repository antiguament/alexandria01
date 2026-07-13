"use client";

import { useState, useCallback } from "react";
import { MessageSquare, Trash2, Clock } from "lucide-react";
import Link from "next/link";

interface StoredSession {
  id: string
  title: string
  updatedAt: string
}

function loadAllSessions(): StoredSession[] {
  if (typeof window === "undefined") return [];
  const stored: StoredSession[] = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key?.startsWith("chat_messages_")) {
      try {
        const raw = sessionStorage.getItem(key);
        if (!raw) continue;
        const msgs = JSON.parse(raw);
        if (!Array.isArray(msgs) || msgs.length === 0) continue;
        const firstUserMsg = msgs.find(
          (m: { role: string }) => m.role === "user"
        );
        const lastMsg = msgs[msgs.length - 1];
        stored.push({
          id: key.replace("chat_messages_", ""),
          title:
            firstUserMsg?.content?.slice(0, 60) ?? "Conversación sin título",
          updatedAt: lastMsg?.createdAt ?? new Date().toISOString(),
        });
      } catch {
        // ignore
      }
    }
  }
  stored.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return stored;
}

export const dynamic = "force-dynamic";

export default function HistorialPage() {
  const [sessions, setSessions] = useState<StoredSession[]>(loadAllSessions);

  const deleteSession = useCallback((id: string) => {
    sessionStorage.removeItem("chat_messages_" + id);
    setSessions(loadAllSessions());
  }, []);

  const deleteAll = useCallback(() => {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith("chat_messages_")) {
        sessionStorage.removeItem(key);
      }
    }
    sessionStorage.removeItem("chat_session_id");
    setSessions([]);
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-100">Historial</h1>
          <p className="text-sm text-zinc-500">
            Tus conversaciones anteriores con el copiloto
          </p>
        </div>
        {sessions.length > 0 && (
          <button
            onClick={deleteAll}
            className="flex items-center gap-1.5 rounded-lg border border-red-900/30 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-950/30"
          >
            <Trash2 size={14} />
            Limpiar todo
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
          <MessageSquare size={40} className="mb-3 opacity-50" />
          <p className="text-lg">No hay conversaciones guardadas</p>
          <p className="text-sm">
            Las conversaciones aparecerán aquí después de usar el chat
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => (
            <Link
              key={session.id}
              href="/chat"
              className="group flex items-center gap-3 rounded-xl border border-zinc-800/50 bg-zinc-900/50 px-4 py-3 transition-all hover:border-zinc-700 hover:bg-zinc-800/50"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-900/30">
                <MessageSquare size={18} className="text-indigo-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-200">
                  {session.title}
                </p>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-600">
                  <Clock size={11} />
                  <span>
                    {new Date(session.updatedAt).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  deleteSession(session.id);
                }}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-600 opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"
              >
                <Trash2 size={15} />
              </button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
