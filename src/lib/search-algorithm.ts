import { searchPopularVideos, YouTubeVideoStats } from "./youtube-scraper";
import { chatCompletion } from "./mistral";

export interface CuratedVideo {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
  stats: YouTubeVideoStats | null;
  ratios: {
    likeRatio: number | null;
    commentRatio: number | null;
    finalScore: number | null;
  };
  language: string;
}

interface TranslationMap {
  en: string;
  de: string;
  ja: string;
}

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1);
  }
  return text;
}

function parseTranslation(content: string, fallback: string): TranslationMap {
  try {
    const cleaned = extractJson(content);
    const parsed = JSON.parse(cleaned);
    return {
      en: typeof parsed.en === "string" && parsed.en.trim() ? parsed.en.trim() : fallback,
      de: typeof parsed.de === "string" && parsed.de.trim() ? parsed.de.trim() : fallback,
      ja: typeof parsed.ja === "string" && parsed.ja.trim() ? parsed.ja.trim() : fallback,
    };
  } catch {
    return { en: fallback, de: fallback, ja: fallback };
  }
}

async function translateQueryToLanguages(query: string): Promise<TranslationMap> {
  const systemPrompt = `Traduce al en/de/ja. JSON: {"en":"...","de":"...","ja":"..."}. Sin texto adicional.`;

  const res = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: query },
    ],
    "mistral-small-latest",
    0.3
  );

  return parseTranslation(res.content, query);
}

function calculateRatios(stats: YouTubeVideoStats | null) {
  if (!stats || !stats.viewCount || stats.viewCount < 10) {
    return { likeRatio: null, commentRatio: null, finalScore: null };
  }
  const hasRealLikes = stats.likeCount > 0 || (stats.commentCount ?? 0) > 0;
  if (!hasRealLikes) {
    return {
      likeRatio: null,
      commentRatio: null,
      finalScore: stats.viewCount,
    };
  }
  const likeRatio = ((stats.likeCount || 0) / stats.viewCount) * 100;
  const commentRatio = ((stats.commentCount || 0) / stats.viewCount) * 100;
  return {
    likeRatio: Math.round(likeRatio * 100) / 100,
    commentRatio: Math.round(commentRatio * 100) / 100,
    finalScore: Math.round((likeRatio * 0.7 + commentRatio * 0.3) * 100) / 100,
  };
}

export async function searchCuratedVideos(
  query: string,
  order: "viewCount" | "rating" | "relevance" | "date" = "viewCount"
): Promise<CuratedVideo[]> {
  const translations = await translateQueryToLanguages(query);

  const uniqueQueries = new Set(Object.values(translations));
  const languages = uniqueQueries.size === 1
    ? { en: translations.en }
    : translations;

  const allResults: CuratedVideo[] = [];

  for (const [lang, translatedQuery] of Object.entries(languages)) {
    let results: Awaited<ReturnType<typeof searchPopularVideos>> = [];
    try {
      results = await searchPopularVideos(translatedQuery, order, 10);
    } catch {
      continue;
    }
    for (const item of results) {
      allResults.push({
        ...item,
        stats: item.stats ?? null,
        ratios: calculateRatios(item.stats ?? null),
        language: lang,
      });
    }
  }

  return allResults
    .sort((a, b) => {
      const scoreA = a.ratios.finalScore ?? 0;
      const scoreB = b.ratios.finalScore ?? 0;
      return scoreB - scoreA;
    });
}
