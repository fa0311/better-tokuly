import type { EmbedStream } from "#/lib/playable";

/** An RPC that answered with an error; `gone` when what it asks about does not exist for a visitor. */
export class RpcError extends Error {
  constructor(readonly status: number) {
    super(`the API answered ${status}`);
  }
  get gone(): boolean {
    return this.status === 404;
  }
}

/** What the embed asks the API, by method; a field at its default is left out of an answer. */
interface Methods {
  "tokuly.video.v1.PlaybackService/StartPlayback": {
    ask: { videoId: string; source: "TRAFFIC_SOURCE_EXTERNAL"; positionSeconds: number };
    answer: { sessionId?: string; reportIntervalSeconds?: number; viewCount?: string };
  };
  "tokuly.video.v1.PlaybackService/ReportPlayback": {
    ask: { sessionId: string; positionSeconds: number; playing: boolean; ended: boolean };
    answer: { viewCount?: string };
  };
  "tokuly.shorts.v1.ShortFeedService/ReportPlayback": {
    ask: {
      reports: {
        shortId: string;
        source: "PLAYBACK_SOURCE_SHARE_LINK";
        watchedMs: number;
        completions: number;
      }[];
    };
    answer: object;
  };
  "tokuly.live.v1.LiveStreamService/GetStream": {
    ask: { streamId: string };
    answer: { stream?: { summary?: { status?: string } } };
  };
  "tokuly.live.v1.LiveStreamService/ReportWatching": {
    ask: { streamId: string; clientId: string };
    answer: {
      status?: string;
      reportIntervalSeconds?: number;
      playback?: Partial<EmbedStream["playback"]>;
    };
  };
}

/**
 * Asks the API as a visitor without an account. No cookie goes along, also where the browser would send
 * one: whoever watches on another site is nobody here, and names no version of the API: a player in
 * somebody's article is no page of ours that could load anew. `leaving`: the request outlives the page.
 */
export async function rpc<M extends keyof Methods>(
  method: M,
  ask: Methods[M]["ask"],
  { leaving = false } = {},
): Promise<Methods[M]["answer"]> {
  const response = await fetch(`/api/${method}`, {
    method: "POST",
    credentials: "omit",
    keepalive: leaving,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(ask),
  });
  if (!response.ok) throw new RpcError(response.status);
  return response.json();
}
