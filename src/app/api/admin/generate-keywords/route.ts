import { NextRequest, NextResponse } from "next/server";
import { chatCompletion } from "@/lib/mistral";

function buildFallbacks(categoria: string, modulo: string, idioma: string, keywords: string[]): [string, string] {
  const langTemplates: Record<string, [string, string]> = {
    en: [`${categoria}: ${modulo} — complete documentary`, `${modulo} ${categoria} advanced analysis 2026`],
    es: [`${categoria}: ${modulo} — documental completo`, `${modulo} ${categoria} análisis avanzado 2026`],
    de: [`${categoria}: ${modulo} — vollständige Dokumentation`, `${modulo} ${categoria} fortgeschrittene Analyse 2026`],
    ja: [`${categoria}：${modulo} — 完全なドキュメンタリー`, `${modulo} ${categoria} 高度な分析 2026`],
    hi: [`${categoria}: ${modulo} — पूर्ण डॉक्यूमेंट्री`, `${modulo} ${categoria} उन्नत विश्लेषण 2026`],
    zh: [`${categoria}：${modulo} — 完整纪录片`, `${modulo} ${categoria} 高级分析 2026`],
    pt: [`${categoria}: ${modulo} — documentário completo`, `${modulo} ${categoria} análise avançada 2026`],
    fr: [`${categoria} : ${modulo} — documentaire complet`, `${modulo} ${categoria} analyse avancée 2026`],
    ko: [`${categoria}: ${modulo} — 완전한 다큐멘터리`, `${modulo} ${categoria} 고급 분석 2026`],
    ar: [`${categoria}: ${modulo} — وثائقي كامل`, `${modulo} ${categoria} تحليل متقدم 2026`],
  };
  const kw = keywords.length ? ` ${keywords.join(" ")}` : "";
  const pair = langTemplates[idioma] ?? langTemplates.en;
  return [`${pair[0]}${kw}`, `${pair[1]}${kw}`];
}

function extractPrompts(content: string): string[] | null {
  try {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start !== -1 && end > start) {
      const parsed = JSON.parse(content.slice(start, end + 1));
      if (Array.isArray(parsed.prompts) && parsed.prompts.length >= 2) {
        return parsed.prompts.slice(0, 2);
      }
      if (typeof parsed.prompt === "string" && parsed.prompt.length > 0) {
        return [parsed.prompt];
      }
    }
  } catch {}
  return null;
}

const LANGUAGE_PROMPTS: Record<string, string> = {
  en: `Return JSON {"prompts":["...","..."]} — 2 DIFFERENT YouTube search phrases for the same topic. Different wording, different angle. Be specific, imaginative, technical. Max 10 words each. Include extra keywords.`,
  es: `Devuelve JSON {"prompts":["...","..."]} — 2 frases de búsqueda DIFERENTES para YouTube sobre el mismo tema. Distinto enfoque, distintas palabras. Específicas, imaginativas, términos técnicos. Máx 10 palabras cada una. Incluye keywords extra.`,
  de: `Gib JSON {"prompts":["...","..."]} zurück — 2 VERSCHIEDENE YouTube-Suchphrasen zum selben Thema. Unterschiedliche Formulierung, anderer Blickwinkel. Spezifisch, kreativ, Fachbegriffe. Max 10 Wörter pro Satz. Inkludiere Keywords.`,
  ja: `JSON {"prompts":["...","..."]} を返してください — 同じトピックの2つの異なるYouTube検索フレーズ。異なる表現、異なる角度。具体的、専門的。最大10語。キーワードを含めて。`,
  hi: `JSON {"prompts":["...","..."]} लौटाएं — एक ही विषय पर 2 अलग-अलग YouTube खोज वाक्यांश। अलग शब्द, अलग दृष्टिकोण। विशिष्ट, रचनात्मक, तकनीकी। अधिकतम 10 शब्द। कीवर्ड शामिल करें।`,
  zh: `返回 JSON {"prompts":["...","..."]} — 同一个主题的2个不同的YouTube搜索短语。不同的措辞，不同的角度。具体、有想象力、技术性。最多10个词。包含关键词。`,
  pt: `Retorne JSON {"prompts":["...","..."]} — 2 frases DIFERENTES de busca no YouTube sobre o mesmo tema. Abordagem diferente, palavras diferentes. Específicas, criativas, técnicas. Máx 10 palavras cada. Inclua keywords.`,
  fr: `Retournez JSON {"prompts":["...","..."]} — 2 phrases de recherche DIFFÉRENTES sur YouTube pour le même sujet. Mots différents, angle différent. Spécifiques, imaginatives, techniques. Max 10 mots. Incluez les mots-clés.`,
  ko: `JSON {"prompts":["...","..."]} 반환 — 같은 주제에 대한 2개의 다른 YouTube 검색어. 다른 표현, 다른 각도. 구체적이고 창의적이며 기술적. 최대 10단어. 키워드 포함.`,
  ar: `أرجع JSON {"prompts":["...","..."]} — عبارتي بحث مختلفتين على يوتيوب لنفس الموضوع. صياغة مختلفة، زاوية مختلفة. محددة، إبداعية، تقنية. 10 كلمات كحد أقصى لكل منهما. تضمين الكلمات المفتاحية.`,
};

export async function POST(req: NextRequest) {
  try {
    const { categoria, modulo, idioma = "en", keywords = [] } = await req.json();

    if (!categoria || !modulo) {
      return NextResponse.json(
        { error: "categoria y modulo son requeridos" },
        { status: 400 }
      );
    }

    const systemPrompt = LANGUAGE_PROMPTS[idioma] ?? LANGUAGE_PROMPTS.en;
    const kwLine = keywords.length ? `, Extra keywords: ${keywords.join(", ")}` : "";
    const seed = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    const res = await chatCompletion(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Category: "${categoria}", Module: "${modulo}"${kwLine} | ${seed}` },
      ],
      "mistral-small-latest",
      0.9
    );

    const prompts = extractPrompts(res.content);

    if (prompts && prompts.length >= 2) {
      const two = prompts.slice(0, 2);
      if (two[0].toLowerCase().trim() === two[1].toLowerCase().trim()) {
        two[1] = buildFallbacks(categoria, modulo, idioma, keywords)[1];
      }
      return NextResponse.json({ prompts: two });
    }
    if (prompts && prompts.length === 1) {
      const second = buildFallbacks(categoria, modulo, idioma, keywords)[1];
      return NextResponse.json({ prompts: [prompts[0], second] });
    }

    return NextResponse.json({ prompts: buildFallbacks(categoria, modulo, idioma, keywords) });
  } catch {
    return NextResponse.json(
      { error: "Error al generar prompt" },
      { status: 500 }
    );
  }
}
