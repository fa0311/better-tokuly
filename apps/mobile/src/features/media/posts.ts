import { ConnectError, common, media, notes, shorts, video } from "@tokuly/api";
import { AssetFailedError, TransferError } from "@tokuly/core/errors";
import { stillThere } from "@tokuly/core/happenings";
import { beingChecked } from "@tokuly/core/media";
import {
  askToPublish,
  newUploadDetails,
  settleUpload,
  type UploadDetails,
  type UploadedDraft,
} from "@tokuly/core/video";
import { randomUUID } from "expo-crypto";
import * as v from "valibot";
import { create } from "zustand";
import {
  type Account,
  AccountChanged,
  currentAccount,
  ensureActive,
  isActive,
} from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
import {
  forgetFiles,
  forgetStrayFiles,
  keepFile,
  readQueue,
  writeQueue,
} from "#/platform/transfer";
import { type UploadOptions, type UploadState, uploadFile } from "./upload";

/** A photo or video picked from the library or taken with the camera. */
export interface LocalMedia {
  uri: string;
  kind: "image" | "video";
  name: string;
  contentType: string;
  /** Videos: seconds, when the picker or the recorder knew it. */
  duration?: number;
  /** Pictures: the size in pixels, when the picker or the editor knew it. */
  width?: number;
  height?: number;
}

export interface StoryDraft {
  title: string;
  /** In the order they play. One without a `thingUrl` is the next of the post's photos and videos. */
  items: { caption: string; thingUrl?: string }[];
  /** FRIENDS or CHOSEN. */
  visibility: common.Visibility;
  /** CHOSEN: who may see it. */
  chosenUserIds: string[];
  /** For adults only. */
  adultsOnly?: boolean;
  /** Whether it carries where its author was when they pressed "post". */
  onMap?: boolean;
}

export interface ShortDraft {
  caption: string;
  visibility: common.Visibility;
  /** VISIBILITY_CIRCLE: which of the creator's circles. */
  circleId: string;
  commentsEnabled: boolean;
  /** The channel it is posted to; empty (or not there) is the account's default one. */
  channelId?: string;
  /** Unset is allowed, as the server's default. */
  allowRemix?: boolean;
  allowDuet?: boolean;
  /** For adults only. */
  adultsOnly?: boolean;
  /** Unset tells the subscribers when it first goes public, as the server's default. */
  notifySubscribers?: boolean;
  /** Whether it carries where its author was when they pressed "post". */
  onMap?: boolean;
  /** Where its sound comes from; unset is the video's own audio as an original sound. */
  sound?: ShortSoundDraft;
  /**
   * What stands for it; unset is the frame the server picks. `image`: the post's picture, next to
   * its video.
   */
  cover?: { kind: "frame"; offsetMs: number } | { kind: "image" };
  /**
   * The clip it is posted from: the short plays the clip's own media, so the post has no video of
   * its own to upload.
   */
  clip?: { id: string; assetId: string };
  /** The short it builds on. */
  remix?: { shortId: string; kind: "remix" | "duet" };
}

/**
 * A long video of a channel, with what is asked about it while it goes up (`editVideoPost`): it
 * becomes a draft, and is published once that is asked.
 */
export interface VideoDraft extends UploadDetails {
  /** Empty: the account's default channel. */
  channelId: string;
}

/** A new file for a video of the creator's (`ReplaceVideoFile`): the video keeps everything else. */
export interface VideoFileDraft {
  /** The video's UUID. */
  videoId: string;
}

/** `SoundInput` as plain data, so that it is kept in the queue file. */
export type ShortSoundDraft =
  | { case: "soundId" | "originalTitle"; value: string }
  | { case: "external"; value: { title: string; artist: string } };

export type PostStatus =
  /** Bytes are going up, or the server is processing them. */
  | "uploading"
  /** Everything is uploaded; the story or short is being created. */
  | "posting"
  /** Its account is not the one in use: it goes on when that account is back. */
  | "paused"
  /** Interrupted (no network, the app was closed): it goes on by itself at the next chance. */
  | "interrupted"
  /** The server refused it (`error` says why, in its words); retried only by hand. */
  | "failed"
  /** A video that is a draft by now, while its page is open: it is done once that is left. */
  | "waiting"
  | "done";

interface PostMedia {
  kind: LocalMedia["kind"];
  upload: UploadState;
  /** Set once the asset is ready to attach, so a retry does not upload it again. */
  assetId?: string;
}

/**
 * A story, a short or a video on its way: its files are uploaded, then it is created.
 * It belongs to the account it was started as (`sessionId`) and is never
 * attached as anyone else: a switch pauses it, it goes on once that account
 * is back, and it is thrown away when that account leaves the device. It is
 * kept on disk so that it survives the app going to the background or being
 * closed.
 */
export interface Post {
  /** Also the idempotency key of the story. */
  id: string;
  sessionId: string;
  kind: "story" | "short" | "video" | "videoFile";
  story?: StoryDraft;
  short?: ShortDraft;
  videoDraft?: VideoDraft;
  /** The draft a video became so far. */
  draft?: UploadedDraft;
  /** The video is public now, or will be by itself; unset, it is a draft. */
  published?: "now" | "whenReady";
  videoFile?: VideoFileDraft;
  media: PostMedia[];
  status: PostStatus;
  /** 0..1 over all of its files. */
  progress: number;
  /** Everything of a file is made, and it is being looked at before others may see it. */
  checking?: boolean;
  /** The server was asked to create it and has not refused: its answer may have been lost on the way. */
  asked?: boolean;
  /** Why it failed, ready to show. */
  error?: string;
  /** The story or short it became; for a video, its short ID (what the studio opens). */
  resultId?: string;
  createdAt: number;
}

/**
 * A post read back from the queue file: the fields the queue goes by are
 * checked, its drafts and upload states (this app's own writing) are kept
 * as they were written.
 */
const StoredPost = v.pipe(
  v.looseObject({
    id: v.string(),
    sessionId: v.string(),
    kind: v.picklist(["story", "short", "video", "videoFile"]),
    media: v.array(v.looseObject({ kind: v.picklist(["image", "video"]), upload: v.unknown() })),
    status: v.picklist([
      "uploading",
      "posting",
      "paused",
      "interrupted",
      "failed",
      "waiting",
      "done",
    ]),
    progress: v.fallback(v.number(), 0),
    createdAt: v.number(),
  }),
  v.transform((stored) => {
    const post = stored as unknown as Post;
    if (post.story) return { ...post, story: keptStory(post.story) };
    // One kept by a version that asked only for a title and a description.
    return post.videoDraft
      ? { ...post, videoDraft: { ...newUploadDetails(), ...post.videoDraft } }
      : post;
  }),
);

/** A story as the queue kept it, also one kept by an earlier version. */
function keptStory(
  story: StoryDraft & { captions?: string[]; audience?: number; audienceUserIds?: string[] },
): StoryDraft {
  const { captions, audience, audienceUserIds, ...kept } = story;
  return {
    ...kept,
    // Its stories were photos and videos only.
    items: captions?.map((caption) => ({ caption })) ?? kept.items,
    // It said 1 for friends and 2 for the friends chosen for it.
    ...(audience !== undefined && {
      visibility: audience === 1 ? common.Visibility.FRIENDS : common.Visibility.CHOSEN,
      chosenUserIds: audienceUserIds ?? [],
    }),
  };
}

interface Posts {
  posts: Post[];
  /** The one that was finished and let go of while its page is open: what that page still shows. */
  finished?: Post;
}

export const usePosts = create<Posts>(() => ({ posts: [] }));

/** The posts of the account in use, newest first (another account's never show). */
export function usePostsOf(sessionId: string | undefined): Post[] {
  return usePosts((state) => state.posts).filter((post) => post.sessionId === sessionId);
}

function find(id: string): Post | undefined {
  return usePosts.getState().posts.find((post) => post.id === id);
}

function edit(id: string, change: (post: Post) => Post): void {
  usePosts.setState((state) => ({
    posts: state.posts.map((post) => (post.id === id ? change(post) : post)),
  }));
  writeQueue(usePosts.getState().posts);
}

function patch(id: string, change: Partial<Post>): void {
  edit(id, (post) => ({ ...post, ...change }));
}

const PURPOSE = {
  story: media.AssetPurpose.STORY,
  short: media.AssetPurpose.SHORT,
  video: media.AssetPurpose.VIDEO,
  videoFile: media.AssetPurpose.VIDEO,
} as const;

/** What a file of the post is uploaded as, and how far its upload has to be before it is attached. */
function uploadOf(
  post: Post,
  item: PostMedia,
): Pick<UploadOptions, "until"> & { purpose: media.AssetPurpose } {
  // Its cover: attached with the short, so it has to be there by then.
  if (post.kind === "short" && item.kind === "image")
    return { purpose: media.AssetPurpose.THUMBNAIL, until: "ready" };
  // A short goes live by itself once its upload is processed, a video is a draft whose
  // processing the editor shows; a story needs it ready.
  return { purpose: PURPOSE[post.kind], until: post.kind === "story" ? "ready" : "stored" };
}

/** The strings of the post kind's own domain, for the server's reasons. */
const NAMESPACE = {
  story: "stories",
  short: "shorts",
  video: "video",
  videoFile: "video",
} as const;

/** The work running now, by post: what a switch stops before the account leaves. */
const running = new Map<string, { controller: AbortController; done: Promise<void> }>();

/** Told the server's every answer about a video on its way. */
let onVideo: ((item: video.Video) => void) | null = null;

/** Hands `listener` every answer about a video on its way, until the answer is called. */
export function followVideos(listener: (item: video.Video) => void): () => void {
  onVideo = listener;
  return () => {
    if (onVideo === listener) onVideo = null;
  };
}

/** Errors that will not go away by sending again: the server's answer, shown as it gave it. */
function isRefusal(error: unknown): boolean {
  if (error instanceof ConnectError) return Boolean(error.metadata.get("x-tokuly-error"));
  // A file too large for the store stays too large.
  if (error instanceof TransferError) return error.status === 413;
  return error instanceof AssetFailedError;
}

/**
 * Creates the story, the short or the video. `signal` is the post's: a switch aborts the
 * request (an idempotency key, or the upload a short is made from, keeps a
 * retry from posting twice).
 */
async function publish(
  account: Account,
  post: Post,
  assetIds: string[],
  signal: AbortSignal,
): Promise<string> {
  if (post.kind === "story") {
    const draft = post.story!;
    const uploads = assetIds.values();
    const { story } = await account.api.service(notes.StoryService).createStory(
      {
        title: draft.title,
        items: draft.items.map(({ caption, thingUrl }) => ({
          caption,
          content: thingUrl
            ? { case: "thingUrl", value: thingUrl }
            : { case: "assetId", value: uploads.next().value ?? "" },
        })),
        visibility: draft.visibility,
        chosenUserIds: draft.visibility === common.Visibility.CHOSEN ? draft.chosenUserIds : [],
        idempotencyKey: post.id,
        adultsOnly: draft.adultsOnly,
        onMap: stillThere(draft.onMap, post.createdAt),
      },
      { signal },
    );
    return story?.id ?? "";
  }
  if (post.kind === "videoFile") {
    const { videoId } = post.videoFile!;
    try {
      await account.api
        .service(video.VideoService)
        .replaceVideoFile({ videoId, assetId: assetIds[0] }, { signal });
    } catch (error) {
      // The upload is the video's already: an answer lost on the way.
      if (
        !(error instanceof ConnectError) ||
        error.metadata.get("x-tokuly-error") !== "ASSET_ALREADY_USED"
      )
        throw error;
    }
    return videoId;
  }
  if (post.kind === "video") {
    // As they are at that moment: they are still written while the video goes up.
    const details = () => find(post.id)?.videoDraft ?? post.videoDraft!;
    const item = await settleUpload({
      client: () => account.api.service(video.VideoService),
      channelId: details().channelId,
      assetId: assetIds[0]!,
      draft: post.draft,
      read: details,
      onDraft: (draft, item) => {
        onVideo?.(item);
        patch(post.id, { draft });
      },
      signal,
    });
    if (item)
      patch(post.id, {
        published: item.summary?.status === video.VideoStatus.PUBLISHED ? "now" : "whenReady",
      });
    return find(post.id)?.draft?.shortId ?? "";
  }
  const draft = post.short!;
  const assetOf = (kind: LocalMedia["kind"]) =>
    assetIds[post.media.findIndex((item) => item.kind === kind)] ?? "";
  try {
    const { short } = await account.api.service(shorts.ShortService).createShort(
      {
        assetId: draft.clip?.assetId ?? assetOf("video"),
        source: draft.clip && { type: common.SubjectType.CLIP, id: draft.clip.id },
        caption: draft.caption,
        visibility: draft.visibility,
        circleId: draft.visibility === common.Visibility.CIRCLE ? draft.circleId : "",
        commentsEnabled: draft.commentsEnabled,
        channelId: draft.channelId ?? "",
        allowRemix: draft.allowRemix,
        allowDuet: draft.allowDuet,
        adultsOnly: draft.adultsOnly,
        notifySubscribers: draft.notifySubscribers,
        onMap: stillThere(draft.onMap, post.createdAt),
        sound: draft.sound && { sound: draft.sound },
        cover: draft.cover && {
          cover:
            draft.cover.kind === "frame"
              ? { case: "offsetMs", value: draft.cover.offsetMs }
              : { case: "assetId", value: assetOf("image") },
        },
        remix: draft.remix && {
          shortId: draft.remix.shortId,
          kind: draft.remix.kind === "duet" ? shorts.RemixKind.DUET : shorts.RemixKind.REMIX,
        },
      },
      { signal },
    );
    return short?.id ?? "";
  } catch (error) {
    // A short is made once per upload: an answer lost on the way means it exists already. A clip
    // may have been posted before this post: the first answer is about that short, not this one.
    if (
      (!draft.clip || post.asked) &&
      error instanceof ConnectError &&
      error.metadata.get("x-tokuly-error") === "ASSET_ALREADY_USED"
    )
      return "";
    throw error;
  }
}

async function work(account: Account, id: string, signal: AbortSignal): Promise<void> {
  const post = find(id)!;
  patch(id, { status: "uploading", checking: false, error: undefined });
  const share = 1 / post.media.length;
  const assetIds: string[] = [];
  for (const [index, item] of post.media.entries()) {
    if (item.assetId) {
      assetIds.push(item.assetId);
      continue;
    }
    const { purpose, until } = uploadOf(post, item);
    const asset = await uploadFile(account, purpose, item.upload, {
      until,
      signal,
      save: (upload) =>
        edit(id, (current) => ({
          ...current,
          media: current.media.map((held, at) => (at === index ? { ...held, upload } : held)),
        })),
      onProgress: (fraction) => patch(id, { progress: (index + fraction) * share }),
      onUpdate: (update) => {
        const checking = beingChecked(update);
        if (find(id)?.checking !== checking) patch(id, { checking });
      },
    });
    edit(id, (current) => ({
      ...current,
      media: current.media.map((held, at) =>
        at === index ? { ...held, assetId: asset.id } : held,
      ),
    }));
    patch(id, { checking: false });
    assetIds.push(asset.id);
  }
  ensureActive(account);
  patch(id, { status: "posting", progress: 1 });
  const ready = find(id)!;
  patch(id, { asked: true });
  const resultId = await publish(account, ready, assetIds, signal);
  const open = post.kind === "video" && watched === id && !find(id)?.published;
  patch(id, { status: open ? "waiting" : "done", resultId });
  forgetFiles(id);
}

/**
 * Runs a post as its own account, if that is the one in use (otherwise it
 * waits). Uploads go on from where they stopped.
 */
export function runPost(id: string): Promise<void> {
  const existing = running.get(id);
  if (existing) return existing.done;
  const post = find(id);
  const account = currentAccount();
  if (!post || post.status === "done" || !account || account.sessionId !== post.sessionId)
    return Promise.resolve();
  const controller = new AbortController();
  const done = work(account, id, controller.signal)
    .catch((error: unknown) => {
      if (!find(id)) return; // Given up meanwhile.
      // Stopped for a switch (or the switch came first): it waits for its account.
      if (error instanceof AccountChanged || controller.signal.aborted || !isActive(account))
        return patch(id, { status: "paused" });
      const message = errorMessage(error, { namespace: NAMESPACE[post.kind] });
      if (isRefusal(error))
        edit(id, (current) => ({
          ...current,
          status: "failed",
          error: message,
          asked: false,
          // Asked for again by a press: nothing goes public by itself after a refusal.
          ...(current.videoDraft && { videoDraft: { ...current.videoDraft, publish: false } }),
        }));
      else patch(id, { status: "interrupted", error: message });
    })
    .finally(() => running.delete(id));
  running.set(id, { controller, done });
  return done;
}

/** Starts a story, a short or a video as the account in use: its files are kept on the device first. */
export async function submitPost(
  draft:
    | { kind: "story"; story: StoryDraft }
    | { kind: "short"; short: ShortDraft }
    | { kind: "video"; videoDraft: VideoDraft }
    | { kind: "videoFile"; videoFile: VideoFileDraft },
  files: LocalMedia[],
): Promise<string> {
  const account = currentAccount();
  if (!account) throw new AccountChanged();
  const id = randomUUID();
  const copies = await Promise.allSettled(
    files.map(async (file, index) => {
      const copy = await keepFile(id, file.uri, `${index}-${file.name}`);
      return {
        kind: file.kind,
        upload: { uri: copy.uri, name: file.name, contentType: file.contentType, size: copy.size },
      };
    }),
  );
  const failed = copies.find((copy): copy is PromiseRejectedResult => copy.status === "rejected");
  if (failed) {
    // Every sibling copy has settled here: the folder can go away as a whole.
    forgetFiles(id);
    throw failed.reason;
  }
  const kept = copies.flatMap((copy) => (copy.status === "fulfilled" ? [copy.value] : []));
  // Picking and copying took a moment: the post is only the account's if it is still the one in use.
  if (!isActive(account)) {
    forgetFiles(id);
    throw new AccountChanged();
  }
  const post: Post = {
    id,
    sessionId: account.sessionId,
    ...draft,
    media: kept,
    status: "uploading",
    progress: 0,
    createdAt: Date.now(),
  };
  usePosts.setState((state) => ({ posts: [post, ...state.posts] }));
  writeQueue(usePosts.getState().posts);
  void runPost(id);
  return id;
}

/** Tries a failed or interrupted post again, from where it stopped. */
export function retryPost(id: string): void {
  void runPost(id);
}

/** What is written about a video on its way: its draft has it once the bytes are up. */
export function editVideoPost(id: string, change: Partial<UploadDetails>): void {
  edit(id, (post) =>
    post.videoDraft ? { ...post, videoDraft: { ...post.videoDraft, ...change } } : post,
  );
}

/** Publishes a video as soon as it can be; `onMap`: with where its author is now. */
export function publishVideoPost(id: string, onMap: boolean): void {
  editVideoPost(id, askToPublish(onMap));
  // One on its way reads it when it gets there.
  void runPost(id);
}

/** Not after all. */
export function keepVideoPost(id: string): void {
  editVideoPost(id, { publish: false });
}

/** The video whose page is open. */
let watched: string | null = null;

/** Whether the page of this video is open: it shows what happens, and nothing else has to say it. */
export function isWatched(id: string): boolean {
  return watched === id;
}

/**
 * The page of a video on its way is open, until the answer is called: a draft waits there for what
 * is still written. Left, the draft gets the last of it and the post is done.
 */
export function watchPost(id: string, onLeft: (post: Post) => void): () => void {
  watched = id;
  return () => {
    if (watched === id) watched = null;
    // A page that is only drawn again is there again at once.
    queueMicrotask(() => {
      if (watched === id) return;
      if (usePosts.getState().finished?.id === id) usePosts.setState({ finished: undefined });
      const post = find(id);
      if (!post) return;
      if (post.status === "waiting") void runPost(id);
      else onLeft(post);
    });
  };
}

/**
 * Gives a post up: its work stops, its files are thrown away, and so is the draft a video became.
 * Rejects when that draft could not be deleted; the post is there then.
 */
export async function discardPost(id: string): Promise<void> {
  const going = running.get(id);
  const creating = find(id)?.kind === "video" && find(id)?.status === "posting";
  going?.controller.abort();
  // The draft may be made at this moment.
  if (creating) await going?.done;
  const made = find(id)?.draft;
  if (made) {
    const account = currentAccount();
    if (account?.sessionId !== find(id)?.sessionId) throw new AccountChanged();
    try {
      await account!.api.service(video.VideoService).deleteVideo({ videoId: made.id });
    } catch (error) {
      patch(id, { status: "interrupted", error: errorMessage(error, { namespace: "video" }) });
      throw error;
    }
  }
  usePosts.setState((state) => ({ posts: state.posts.filter((post) => post.id !== id) }));
  writeQueue(usePosts.getState().posts);
  forgetFiles(id);
}

/** A finished post leaves the list once it was seen; its page, if open, has it until that is left. */
export function dismissPost(id: string): void {
  usePosts.setState((state) => ({
    posts: state.posts.filter((post) => post.id !== id),
    finished: watched === id ? find(id) : state.finished,
  }));
  writeQueue(usePosts.getState().posts);
}

/**
 * Before the account in use leaves (a switch, a sign-out): everything it has
 * running stops, and is waited for, so that nothing it started can make a
 * request once another account's tokens are in place.
 */
export async function pauseRunning(): Promise<void> {
  const all = [...running.values()];
  for (const { controller } of all) controller.abort();
  await Promise.all(all.map(({ done }) => done));
}

/** The network came back: interrupted posts go on; refused ones still wait for a hand retry. */
export function resumeInterrupted(): void {
  const account = currentAccount();
  for (const post of usePosts.getState().posts)
    if (post.sessionId === account?.sessionId && post.status === "interrupted")
      void runPost(post.id);
}

/**
 * Picks the queue up: on start, and whenever the app comes back to the
 * front. The active account's posts go on; those of accounts no longer on
 * this device (signed out) are thrown away with their files — the server
 * deletes their unused uploads by itself.
 */
export async function resumePosts(onDevice: ReadonlySet<string>): Promise<void> {
  if (usePosts.getState().posts.length === 0) {
    const stored = await readQueue(StoredPost);
    // Unless one was started, or the queue was picked up, while the file was read.
    usePosts.setState((state) => (state.posts.length === 0 ? { posts: stored } : state));
  }
  const { posts } = usePosts.getState();
  const kept = posts.filter((post) => onDevice.has(post.sessionId) && post.status !== "done");
  if (kept.length !== posts.length) {
    usePosts.setState({ posts: kept });
    writeQueue(kept);
    for (const post of posts) if (!kept.includes(post)) forgetFiles(post.id);
  }
  forgetStrayFiles(new Set(kept.map((post) => post.id)));
  const account = currentAccount();
  for (const post of kept)
    if (post.sessionId === account?.sessionId && post.status !== "failed") void runPost(post.id);
}
