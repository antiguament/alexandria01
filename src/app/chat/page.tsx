"use client";

import { useState, useCallback } from "react";
import { ChatWindow } from "@/components/chat/ChatWindow";
import type { ChatMessage } from "@/types/chat";

function generateId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function initSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = sessionStorage.getItem("chat_session_id");
  if (!sid) {
    sid = `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem("chat_session_id", sid);
  }
  return sid;
}

function initMessages(): ChatMessage[] {
  const sid = initSessionId();
  try {
    const stored = sessionStorage.getItem("chat_messages_" + sid);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((m: { createdAt: string }) => ({
        ...m,
        createdAt: new Date(m.createdAt),
      }));
    }
  } catch {
    // ignore
  }
  return [];
}

export const dynamic = "force-dynamic";

export default function ChatPage() {
  const [sessionId] = useState(initSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(initMessages);
  const [loading, setLoading] = useState(false);
  const [clearKey, setClearKey] = useState(0);

  const persistMessages = useCallback(
    (msgs: ChatMessage[]) => {
      try {
        sessionStorage.setItem(
          "chat_messages_" + sessionId,
          JSON.stringify(msgs)
        );
      } catch {
        // quota exceeded, ignore
      }
    },
    [sessionId]
  );

  const handleSend = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: generateId(),
        role: "user",
        content: text,
        createdAt: new Date(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      persistMessages(updatedMessages);
      setLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, sessionId }),
        });

        if (!res.ok) throw new Error("Error en la respuesta");

        const data = await res.json();

        const aiMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: data.content,
          video: data.video ?? undefined,
          createdAt: new Date(),
        };

        const finalMessages = [...updatedMessages, aiMsg];
        setMessages(finalMessages);
        persistMessages(finalMessages);
      } catch {
        const errorMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: "Lo siento, ocurrió un error. Por favor intenta de nuevo.",
          createdAt: new Date(),
        };
        const finalMessages = [...updatedMessages, errorMsg];
        setMessages(finalMessages);
        persistMessages(finalMessages);
      } finally {
        setLoading(false);
      }
    },
    [messages, sessionId, persistMessages]
  );

  const handleClear = useCallback(() => {
    setMessages([]);
    setClearKey((k) => k + 1);
    try {
      sessionStorage.removeItem("chat_messages_" + sessionId);
      sessionStorage.removeItem("chat_session_id");
    } catch {}
  }, [sessionId]);

  return (
    <div className="flex h-[calc(100dvh-56px-130px)] flex-col" key={clearKey}>
      <ChatWindow messages={messages} onSend={handleSend} loading={loading} onClear={handleClear} />
    </div>
  );
}
