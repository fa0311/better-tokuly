import type { QueryClient } from "@tanstack/query-core";
import type { video } from "@tokuly/api";
import { reread } from "../query";
import { patchVideoEverywhere } from "./cache";
import { videoKeys } from "./keys";

/** The realtime topic of a video's viewers: anyone who may watch it subscribes (`VideoReplaced`). */
export function videoTopic(videoId: string): string {
  return `video:${videoId}`;
}

/** What {@link followReplacedFile} needs of a realtime connection (both apps' clients have it). */
export interface TopicConnection {
  onFrame(
    listener: (frame: { topic: string; body: { case?: string; value?: unknown } }) => void,
  ): () => void;
  subscribe(topic: string, options?: { onSubscribed?(): void }): { release(): void };
  start(): void;
}

/**
 * Keeps an open video (a watch page, a party's player, the studio editor) on
 * the file the video plays: when its owner replaced the file, the server says
 * so on the video's topic, and the video (cached under `videoKey`) is read
 * again. `onReplaced` runs first, so a player can note where it was and go
 * on from there. Cards of the video elsewhere follow once the video is read
 * (see {@link patchReplacedCards}). Returns a function that stops it.
 */
export function followReplacedFile(
  queryClient: QueryClient,
  connection: TopicConnection,
  videoId: string,
  videoKey: string,
  onReplaced?: () => void,
): () => void {
  const topic = videoTopic(videoId);
  const offFrame = connection.onFrame((frame) => {
    if (frame.topic !== topic || frame.body.case !== "video") return;
    const event = (frame.body.value as video.VideoEvent | undefined)?.event;
    if (event?.case !== "videoReplaced") return;
    onReplaced?.();
    void reread(queryClient, [videoKeys.video(videoKey)]);
  });
  const { release } = connection.subscribe(topic);
  connection.start();
  return () => {
    offFrame();
    release();
  };
}

/** After a replaced video was read again: its cards wherever they are listed show the new picture and length. */
export function patchReplacedCards(queryClient: QueryClient, summary: video.VideoSummary): void {
  patchVideoEverywhere(queryClient, summary.id, (card) =>
    card.thumbnail?.url === summary.thumbnail?.url &&
    card.previewUrl === summary.previewUrl &&
    card.durationSeconds === summary.durationSeconds
      ? card
      : {
          ...card,
          thumbnail: summary.thumbnail,
          previewUrl: summary.previewUrl,
          durationSeconds: summary.durationSeconds,
        },
  );
}

/**
 * Where a player goes on after its video switched to a replaced file: where
 * it was, unless the new file is shorter (then from the start).
 */
export function positionAfterReplacement(was: number, durationSeconds: number): number {
  return was > 0 && was < durationSeconds - 1 ? was : 0;
}
