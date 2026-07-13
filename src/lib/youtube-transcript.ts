import { fetchTranscript } from "youtube-transcript";

const TRANSCRIPT_TIMEOUT = 8000;

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const result = await Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        controller.signal.addEventListener("abort", () =>
          reject(new Error("Tiempo de espera agotado"))
        )
      ),
    ]);
    return result;
  } finally {
    clearTimeout(timer);
  }
}

export async function getTranscript(youtubeId: string): Promise<string> {
  const segments = await withTimeout(
    fetchTranscript(youtubeId),
    TRANSCRIPT_TIMEOUT
  );
  return segments.map((seg) => seg.text.trim()).filter(Boolean).join(" ");
}
