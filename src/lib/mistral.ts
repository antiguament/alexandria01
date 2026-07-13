import { googleChatCompletion } from "./google-ai";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const BASE_URL = "https://api.mistral.ai/v1";

export interface MistralMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface MistralResponse {
  id: string
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

interface CatalogEntry {
  id: number
  titulo: string
  ruta: string
  modulo: string
}

export async function chatCompletion(
  messages: MistralMessage[],
  model = "mistral-small-latest",
  temperature = 0.7,
  catalog?: CatalogEntry[]
): Promise<MistralResponse> {
  // 1️⃣ Try Mistral
  if (MISTRAL_API_KEY) {
    try {
      const res = await fetch(`${BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${MISTRAL_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          maxTokens: 512,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          id: data.id,
          content: data.choices?.[0]?.message?.content ?? "",
          usage: {
            promptTokens: data.usage?.prompt_tokens ?? 0,
            completionTokens: data.usage?.completion_tokens ?? 0,
            totalTokens: data.usage?.total_tokens ?? 0,
          },
        };
      }
    } catch {}
  }

  // 2️⃣ Fallback → Google Gemini
  const google = await googleChatCompletion(messages, temperature);
  if (google && google.content) return google;

  // 3️⃣ Fallback offline
  return {
    id: "fallback",
    content: getFallbackResponse(messages, catalog),
    usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
  };
}

function findVideo(catalog: CatalogEntry[] | undefined, keywords: string[]): CatalogEntry | null {
  if (!catalog || catalog.length === 0) return null;
  const match = catalog.find((v) =>
    keywords.some((kw) => v.titulo.toLowerCase().includes(kw) || v.modulo.toLowerCase().includes(kw) || v.ruta.toLowerCase().includes(kw))
  );
  return match ?? null;
}

function videoTag(v: CatalogEntry): string {
  return `\n\n[[VIDEO:${v.id}]]`;
}

function getFallbackResponse(messages: MistralMessage[], catalog?: CatalogEntry[]): string {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUserMsg) return "¿En qué puedo ayudarte?";

  const q = lastUserMsg.content.toLowerCase();

  if (q.includes("hola") || q.includes("buenas")) {
    return "¡Hola! Soy Alexandria. Elige un tema de las 9 columnas y te recomendaré el mejor video." + (catalog?.[0] ? videoTag(catalog[0]) : "");
  }
  if (q.includes("mental") || q.includes("abundancia") || q.includes("estoico") || q.includes("enfoque") || q.includes("productividad")) {
    const v = findVideo(catalog, ["abundancia", "scarcity", "mentalidad"]);
    return "**Dominio Mental**: psicología de abundancia, estoicismo y deep work." + (v ? videoTag(v) : "");
  }
  if (q.includes("biohack") || q.includes("sueño") || q.includes("ayuno") || q.includes("nutrición") || q.includes("longevidad")) {
    return "**Biohacking**: sueño, nutrición cerebral, ayuno y longevidad." + (catalog?.[Math.min(1, catalog.length - 1)] ? videoTag(catalog[Math.min(1, catalog.length - 1)]) : "");
  }
  if (q.includes("inglés") || q.includes("idioma") || q.includes("comunicación") || q.includes("acento")) {
    const v = findVideo(catalog, ["inglés", "english", "pronunciación"]);
    return v ? "**Comunicación Global**: " + v.titulo + videoTag(v) : "**Comunicación**: inglés de negocios, acentos y vocabulario global.";
  }
  if (q.includes("persuas") || q.includes("carisma") || q.includes("storytelling") || q.includes("copywriting") || q.includes("oratoria")) {
    return "**Persuasión**: lenguaje corporal, storytelling y copywriting." + (catalog?.[Math.min(2, catalog.length - 1)] ? videoTag(catalog[Math.min(2, catalog.length - 1)]) : "");
  }
  if (q.includes("energ") || q.includes("motor") || q.includes("batería") || q.includes("solar") || q.includes("off-grid")) {
    const v = findVideo(catalog, ["magnetic", "solar", "motor"]);
    return v ? "**Ingeniería del Futuro**: " + v.titulo + videoTag(v) : "**Energías**: motores magnéticos, baterías y off-grid.";
  }
  if (q.includes("auto") || q.includes("retrofit") || q.includes("domótica") || q.includes("iot") || q.includes("robótica")) {
    return "**Tecnologías Prácticas**: retrofitting, domótica y robótica." + (catalog?.[Math.min(3, catalog.length - 1)] ? videoTag(catalog[Math.min(3, catalog.length - 1)]) : "");
  }
  if (q.includes("finanzas") || q.includes("cripto") || q.includes("blockchain") || q.includes("defi") || q.includes("inversión")) {
    return "**Finanzas Modernas**: cripto, DeFi, tokenización e inversión asimétrica." + (catalog?.[Math.min(4, catalog.length - 1)] ? videoTag(catalog[Math.min(4, catalog.length - 1)]) : "");
  }
  if (q.includes("ia") || q.includes("inteligencia artificial") || q.includes("prompt") || q.includes("saas") || q.includes("ciberseguridad")) {
    const v = findVideo(catalog, ["python", "automatización", "prompt"]);
    return v ? "**IA y Modelos Digitales**: " + v.titulo + videoTag(v) : "**IA**: prompts, agentes, SaaS y ciberseguridad.";
  }
  if (q.includes("naturaleza") || q.includes("asombro") || q.includes("ilusionismo") || q.includes("magia") || q.includes("cosmos") || q.includes("asmr")) {
    const v = findVideo(catalog, ["ocean", "magic", "naturaleza"]);
    return v ? "**Asombro**: " + v.titulo + videoTag(v) : "**Asombro**: naturaleza 4K, ilusionismo y ASMR.";
  }

  return "9 columnas: 🧠 Dominio Mental · 🧬 Biohacking · 🌍 Comunicación · 🎙️ Persuasión · ⚛️ Ingeniería · 🚗 Tecnología · ₿ Finanzas · 🤖 IA · 🌿 Asombro. ¿Cuál te interesa?" + (catalog?.[0] ? videoTag(catalog[0]) : "");
}
