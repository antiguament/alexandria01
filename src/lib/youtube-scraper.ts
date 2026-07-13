import ytSearch from "yt-search";

export interface YouTubeSearchItem {
  youtubeId: string;
  titulo: string;
  descripcion: string;
  thumbnailUrl: string;
  canalNombre: string;
  canalId: string;
  canalUrl: string;
}

export interface YouTubeVideoStats {
  viewCount: number;
  likeCount: number;
  commentCount?: number;
}

export async function searchPopularVideos(
  query: string,
  _order?: string,
  maxResults = 10
): Promise<(YouTubeSearchItem & { stats?: YouTubeVideoStats })[]> {
  const pages = Math.max(1, Math.ceil(maxResults / 20));
  const result = await ytSearch({ query, pages });
  return result.videos.slice(0, maxResults).map((v) => ({
    youtubeId: v.videoId,
    titulo: v.title,
    descripcion: v.description ?? "",
    thumbnailUrl: v.thumbnail ?? "",
    canalNombre: v.author?.name ?? "",
    canalId: v.author?.url?.split("/").pop() ?? "",
    canalUrl: v.author?.url ?? "",
    stats: {
      viewCount: v.views ?? 0,
      likeCount: 0,
      commentCount: 0,
    },
  }));
}

export async function getVideoDetails(
  youtubeId: string
): Promise<YouTubeSearchItem & { duracion: number; stats?: YouTubeVideoStats }> {
  const result = await ytSearch({ query: youtubeId, pages: 1 });
  const v = result.videos.find((x) => x.videoId === youtubeId) ?? result.videos[0];
  return {
    youtubeId: v?.videoId ?? youtubeId,
    titulo: v?.title ?? "",
    descripcion: v?.description ?? "",
    thumbnailUrl: v?.thumbnail ?? "",
    canalNombre: v?.author?.name ?? "",
    canalId: v?.author?.url?.split("/").pop() ?? "",
    canalUrl: v?.author?.url ?? "",
    duracion: v?.duration?.seconds ?? 0,
    stats: {
      viewCount: v?.views ?? 0,
      likeCount: 0,
      commentCount: 0,
    },
  };
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
