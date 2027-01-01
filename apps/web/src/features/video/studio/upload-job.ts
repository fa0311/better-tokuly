import type { QueryClient } from "@tanstack/react-query";
import { media, video } from "@tokuly/api";
import {
  askToPublish,
  settleUpload,
  type UploadDetails,
  type UploadedDraft,
  uploadUnsaved,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { toast } from "sonner";
import { create } from "zustand";
import { errorMessage } from "#/lib/errors";
import { holdPage } from "#/lib/page-held";
import { say } from "#/lib/say";
import { uploadFile } from "#/lib/upload";
import { storeVideo, videoClient, videoKeys } from "../api";

/**
 * The video on its way up. It lives here and not in the upload page, so that leaving the page
 * loses nothing: the file goes on, becomes a draft with what was written, and is published if that
 * was asked. One at a time; the page shows it until it is let go of. A browser cannot go on with a
 * file once the tab is closed, so the tab asks first. (An account switch loads the page anew.)
 */
export interface UploadJob {
  file: File;
  channelId: string;
  details: UploadDetails;
  /** 0…1 of the file's bytes that reached storage. */
  progress: number;
  /** The upload, once all of its bytes are up. */
  assetId?: string;
  /** What it became. */
  draft?: UploadedDraft;
  /** The server is being told. */
  settling: boolean;
  /** Why it stopped. */
  failed?: string;
  /** It is the studio's now: out at once, or by itself later. The page shows it until it is left. */
  published?: "now" | "later";
}

/** What the page that started it lends: they outlive the page. */
interface Surroundings {
  queryClient: QueryClient;
  /** Opens the upload page. */
  openUpload(): void;
  /** Opens a video in the studio, by its short ID. */
  openVideo(shortId: string): void;
}

export const useUploadJob = create<{ job: UploadJob | null }>(() => ({ job: null }));

let around: Surroundings | null = null;
let abort: AbortController | null = null;
/** The page is open: it shows what happens, and nothing else has to say it. */
let watched = false;

const current = () => useUploadJob.getState().job;
const set = (job: UploadJob | null) => useUploadJob.setState({ job });
/** What is said about an upload that was left: the newest word on it takes the place of the last. */
const TOAST = "upload";

/** Whether closing the tab would lose something. */
const atRisk = (job: UploadJob) => !job.failed && uploadUnsaved(job.draft?.saved, job.details);

/** Until the job is let go of, the page does not reload by itself. */
let held: (() => void) | null = null;

function onBeforeUnload(event: BeforeUnloadEvent) {
  const job = current();
  if (job && atRisk(job)) event.preventDefault();
}

/** Sends a file as a new video of the channel; what was written about the last one is kept. */
export function startUpload(
  file: File,
  channelId: string,
  details: UploadDetails,
  surroundings: Surroundings,
): void {
  abort?.abort();
  around = surroundings;
  window.addEventListener("beforeunload", onBeforeUnload);
  held ??= holdPage();
  set({ file, channelId, details, progress: 0, settling: false });
  void run();
}

export function retryUpload(): void {
  void run();
}

export function editUpload(patch: Partial<UploadDetails>): void {
  const job = current();
  if (job) set({ ...job, details: { ...job.details, ...patch } });
}

/** Nothing is lost any more by closing the tab or by loading the page anew. */
function safe(): void {
  abort = null;
  window.removeEventListener("beforeunload", onBeforeUnload);
  held?.();
  held = null;
}

/** Lets go of it: the page is free for another one. */
function letGo(): void {
  safe();
  set(null);
}

/** Uploads what is not up yet, then brings the server to what was written. */
async function run(): Promise<void> {
  const controller = new AbortController();
  abort = controller;
  const { signal } = controller;
  const patch = (change: Partial<UploadJob>) => {
    const job = current();
    if (job && !signal.aborted) set({ ...job, ...change });
  };
  patch({ failed: undefined });
  try {
    const job = current();
    if (job && !job.assetId) {
      const asset = await uploadFile(job.file, {
        purpose: media.AssetPurpose.VIDEO,
        signal,
        onProgress: (progress) => patch({ progress }),
      });
      patch({ progress: 1, assetId: asset.id });
    }
    await settle(signal, patch);
  } catch (error) {
    if (signal.aborted) return;
    const failed = errorMessage(error, { namespace: "video" });
    // Asked for again by a press: nothing goes public by itself after a refusal.
    const details = current()?.details;
    patch({ failed, settling: false, ...(details && { details: { ...details, publish: false } }) });
    if (watched) return;
    say(
      VIDEO_ANSWERS,
      "studio.upload.left.failed",
      { reason: failed },
      { id: TOAST, step: () => around?.openUpload() },
    );
  }
}

async function settle(signal: AbortSignal, patch: (change: Partial<UploadJob>) => void) {
  const job = current();
  if (!job?.assetId || job.settling) return;
  patch({ settling: true });
  const published = await settleUpload({
    client: videoClient,
    channelId: job.channelId,
    assetId: job.assetId,
    draft: job.draft,
    read: () => current()?.details ?? job.details,
    onDraft: (draft, item) => {
      patch({ draft });
      store(item);
    },
    signal,
  });
  if (signal.aborted) return;
  patch({ settling: false });
  if (published?.summary) finished(published.summary);
  else if (!watched) becameDraft();
}

function store(item: video.Video): void {
  const summary = item.summary;
  if (!around || !summary) return;
  const { queryClient } = around;
  storeVideo(queryClient, summary.shortId, item);
  void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
}

/** It is published, or will be by itself: the studio goes on from here. */
function finished(summary: video.VideoSummary): void {
  const go = () => around?.openVideo(summary.shortId);
  const now = summary.status === video.VideoStatus.PUBLISHED;
  const job = current();
  if (watched && job) {
    // The open page keeps it until the studio is there: it does not ask for a video in between.
    safe();
    set({ ...job, published: now ? "now" : "later" });
  } else letGo();
  say(
    VIDEO_ANSWERS,
    now ? "studio.toast.published" : "studio.toast.publishWhenReady",
    {},
    watched ? {} : { id: TOAST, step: go },
  );
  if (watched) go();
}

function becameDraft(): void {
  const shortId = current()?.draft?.shortId ?? "";
  letGo();
  say(
    VIDEO_ANSWERS,
    "studio.upload.left.draft",
    {},
    { id: TOAST, step: () => around?.openVideo(shortId) },
  );
}

/** Published as soon as it can be; `onMap`: with where its author is now. */
export function publishUpload(onMap: boolean): void {
  editUpload(askToPublish(onMap));
  const job = current();
  // Still going up: what is asked is read once it is there.
  if (job?.assetId && !job.settling) void run();
}

/** Not published after all. */
export function keepUpload(): void {
  editUpload({ publish: false });
}

/** The page is there (`true`), or was left: then the rest happens by itself, and it says where. */
export function watchUpload(open: boolean): void {
  watched = open;
  if (open) {
    toast.dismiss(TOAST);
    return;
  }
  // A page that is only drawn again is there again at once.
  queueMicrotask(() => {
    const job = current();
    if (watched || !job || job.failed) return;
    if (job.published) {
      letGo();
      return;
    }
    if (job.draft && !job.settling) {
      if (atRisk(job)) void run();
      else becameDraft();
      return;
    }
    say(
      VIDEO_ANSWERS,
      job.details.publish ? "studio.upload.left.whenReady" : "studio.upload.left.going",
      {},
      { id: TOAST, step: () => around?.openUpload() },
    );
  });
}

/** Gives the video up, with the draft it may have become. */
export async function discardUpload(): Promise<void> {
  const job = current();
  const queryClient = around?.queryClient;
  abort?.abort();
  const videoId = job?.draft?.id;
  if (videoId) await videoClient().deleteVideo({ videoId });
  letGo();
  void queryClient?.invalidateQueries({ queryKey: videoKeys.studio });
}
