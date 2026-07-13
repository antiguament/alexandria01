const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = "https://www.googleapis.com/youtube/v3";
const FETCH_TIMEOUT = 8000;

async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

interface YouTubeApiSnippet {
  title: string;
  description: string;
  thumbnails: {
    maxres?: { url: string };
    high?: { url: string };
    medium?: { url: string };
  };
  channelTitle: string;
  channelId: string;
}

interface YouTubeSearchItemRaw {
  id: { videoId: string };
  snippet: YouTubeApiSnippet;
}

interface YouTubeVideoItemRaw {
  id: string;
  snippet: YouTubeApiSnippet;
  contentDetails: { duration: string };
  statistics?: {
    viewCount: string;
    likeCount: string;
    commentCount?: string;
  };
}

export interface YouTubeSearchItem {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
}

export interface YouTubeVideoDetail {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
  duracion: number;
}

export interface YouTubeVideoStats {
  viewCount: number;
  likeCount: number;
  commentCount?: number;
}

function parseISO8601Duration(duration: string): number {
  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1]?.replace("H", "") ?? "0", 10);
  const minutes = parseInt(match[2]?.replace("M", "") ?? "0", 10);
  const seconds = parseInt(match[3]?.replace("S", "") ?? "0", 10);
  return hours * 3600 + minutes * 60 + seconds;
}

export async function searchVideos(
  query: string,
  maxResults = 20
): Promise<YouTubeSearchItem[]> {
  if (!YT_API_KEY) throw new Error("YOUTUBE_API_KEY no configurada");

  const url = new URL(`${BASE_URL}/search`);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("type", "video");
  url.searchParams.set("key", YT_API_KEY);

  const res = await fetchWithTimeout(url.toString());
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error?.error?.message ?? "Error en YouTube API");
  }

  const data: { items?: YouTubeSearchItemRaw[] } = await res.json();
  return (data.items ?? []).map((item) => ({
    youtubeId: item.id.videoId,
    titulo: item.snippet.title,
    descripcion: item.snippet.description,
    thumbnailUrl:
      item.snippet.thumbnails.maxres?.url ??
      item.snippet.thumbnails.high?.url ??
      item.snippet.thumbnails.medium?.url ??
      "",
    canalNombre: item.snippet.channelTitle,
    canalId: item.snippet.channelId,
    canalUrl: `https://youtube.com/channel/${item.snippet.channelId}`,
  }));
}

export async function searchPopularVideos(
  query: string,
  order: "viewCount" | "rating" | "relevance" | "date" = "viewCount",
  maxResults = 10
): Promise<(YouTubeSearchItem & { stats?: YouTubeVideoStats })[]> {
  if (!YT_API_KEY) throw new Error("YOUTUBE_API_KEY no configurada");

  const url = new URL(`${BASE_URL}/search`);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("type", "video");
  url.searchParams.set("order", order);
  url.searchParams.set("key", YT_API_KEY);

  const res = await fetchWithTimeout(url.toString());
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error?.error?.message ?? "Error en YouTube API");
  }

  const data: { items?: YouTubeSearchItemRaw[] } = await res.json();
  const items: YouTubeSearchItem[] = (data.items ?? []).map((item) => ({
    youtubeId: item.id.videoId,
    titulo: item.snippet.title,
    descripcion: item.snippet.description,
    thumbnailUrl:
      item.snippet.thumbnails.maxres?.url ??
      item.snippet.thumbnails.high?.url ??
      item.snippet.thumbnails.medium?.url ??
      "",
    canalNombre: item.snippet.channelTitle,
    canalId: item.snippet.channelId,
    canalUrl: `https://youtube.com/channel/${item.snippet.channelId}`,
  }));

  const stats = await getVideosStats(items.map((i) => i.youtubeId)).catch(() => []);

  return items.map((item) => ({
    ...item,
    stats: stats.find((s) => s.youtubeId === item.youtubeId)?.stats,
  }));
}

export async function getVideosStats(
  youtubeIds: string[]
): Promise<{ youtubeId: string; stats: YouTubeVideoStats }[]> {
  if (!YT_API_KEY || youtubeIds.length === 0) return [];

  const url = new URL(`${BASE_URL}/videos`);
  url.searchParams.set("part", "statistics");
  url.searchParams.set("id", youtubeIds.join(","));
  url.searchParams.set("key", YT_API_KEY);

  const res = await fetchWithTimeout(url.toString(), 5000);
  if (!res.ok) return [];

  const data: { items?: YouTubeVideoItemRaw[] } = await res.json();
  return (data.items ?? []).map((item) => ({
    youtubeId: item.id,
    stats: {
      viewCount: parseInt(item.statistics?.viewCount ?? "0", 10),
      likeCount: parseInt(item.statistics?.likeCount ?? "0", 10),
      commentCount: parseInt(item.statistics?.commentCount ?? "0", 10),
    },
  }));
}

export async function getVideoDetails(
  youtubeId: string
): Promise<YouTubeVideoDetail> {
  if (!YT_API_KEY) throw new Error("YOUTUBE_API_KEY no configurada");

  const url = new URL(`${BASE_URL}/videos`);
  url.searchParams.set("part", "snippet,contentDetails");
  url.searchParams.set("id", youtubeId);
  url.searchParams.set("key", YT_API_KEY);

  const res = await fetchWithTimeout(url.toString());
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error?.error?.message ?? "Error en YouTube API");
  }

  const data: { items?: YouTubeVideoItemRaw[] } = await res.json();
  const item = data.items?.[0];
  if (!item) throw new Error("Video no encontrado");

  return {
    youtubeId: item.id,
    titulo: item.snippet.title,
    descripcion: item.snippet.description,
    thumbnailUrl:
      item.snippet.thumbnails.maxres?.url ??
      item.snippet.thumbnails.high?.url ??
      item.snippet.thumbnails.medium?.url ??
      "",
    canalNombre: item.snippet.channelTitle,
    canalId: item.snippet.channelId,
    canalUrl: `https://youtube.com/channel/${item.snippet.channelId}`,
    duracion: parseISO8601Duration(item.contentDetails.duration),
  };
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
