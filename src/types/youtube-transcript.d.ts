declare module "youtube-transcript" {
  interface TranscriptSegment {
    text: string;
    duration: number;
    offset: number;
    lang?: string;
  }

  interface TranscriptConfig {
    lang?: string;
    retries?: number;
    signal?: AbortSignal;
  }

  export function fetchTranscript(
    videoId: string,
    config?: TranscriptConfig
  ): Promise<TranscriptSegment[]>;
}
