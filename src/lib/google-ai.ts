const GOOGLE_AI_KEY = process.env.GOOGLE_AI_API_KEY;
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

import type { MistralMessage, MistralResponse } from "./mistral";

export async function googleChatCompletion(
  messages: MistralMessage[],
  temperature = 0.7
): Promise<MistralResponse | null> {
  if (!GOOGLE_AI_KEY) return null;

  const systemMsg = messages.find((m) => m.role === "system");
  const others = messages.filter((m) => m.role !== "system");

  const contents = others.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const systemInstruction = systemMsg
    ? { parts: [{ text: systemMsg.content }] }
    : undefined;

  try {
    const res = await fetch(`${BASE_URL}?key=${GOOGLE_AI_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        systemInstruction,
        generationConfig: {
          temperature,
          maxOutputTokens: 512,
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error("Google AI error:", err);
      return null;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    return {
      id: "google",
      content: text,
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    };
  } catch {
    return null;
  }
}
