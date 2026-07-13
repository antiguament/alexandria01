declare module "yt-search" {
  interface YouTubeSearchAuthor {
    name: string;
    url: string;
    verified?: boolean;
  }

  interface YouTubeSearchVideoResult {
    type: "video";
    videoId: string;
    url: string;
    title: string;
    description: string;
    image: string;
    thumbnail: string;
    seconds: number;
    timestamp: string;
    duration: { seconds: number; timestamp: string };
    ago: string;
    views: number;
    author: YouTubeSearchAuthor;
  }

  interface YouTubeSearchOptions {
    query: string;
    pages?: number;
  }

  interface YouTubeSearchResult {
    videos: YouTubeSearchVideoResult[];
  }

  function ytSearch(query: string): Promise<YouTubeSearchResult>;
  function ytSearch(options: YouTubeSearchOptions): Promise<YouTubeSearchResult>;

  export default ytSearch;
}
