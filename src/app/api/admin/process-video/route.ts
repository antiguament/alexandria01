import { NextRequest, NextResponse } from "next/server";
import { getTranscript } from "@/lib/youtube-transcript";
import { chatCompletion } from "@/lib/mistral";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get("videoId");

  if (!videoId) {
    return NextResponse.json(
      { error: "Parámetro 'videoId' requerido" },
      { status: 400 }
    );
  }

  try {
    const transcript = await getTranscript(videoId);

    if (!transcript.trim()) {
      return NextResponse.json(
        { error: "Este video no tiene transcripción disponible" },
        { status: 422 }
      );
    }

    const systemPrompt = `Analiza la transcripción. Devuelve JSON: {"resumen":"2-3 oraciones en español","notasTecnicas":"datos clave o '—'"}. Sin texto adicional.`;

    const aiResponse = await chatCompletion(
      [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Transcripción:\n\n${transcript.slice(0, 15000)}`,
        },
      ],
      "mistral-small-latest",
      0.3
    );

    let resumen = "";
    let notasTecnicas = "";

    try {
      const cleaned = aiResponse.content
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned);
      resumen = typeof parsed.resumen === "string" ? parsed.resumen.trim() : "";
      notasTecnicas =
        typeof parsed.notasTecnicas === "string"
          ? parsed.notasTecnicas.trim()
          : "";
    } catch {
      resumen = aiResponse.content;
    }

    return NextResponse.json({
      resumen,
      notasTecnicas,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "No se pudo extraer la transcripción. Verifica si el video tiene subtítulos habilitados.",
      },
      { status: 422 }
    );
  }
}
