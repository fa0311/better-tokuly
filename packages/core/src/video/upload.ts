import { common, errorReason, video } from "@tokuly/api";
import { stillThere } from "../happenings/posted";
import type { ClientSource } from "../query";

/**
 * A video from the file picked to the draft or the publication, as every app does it: the file goes
 * up at once and its details are asked meanwhile. Here is what becomes of the details and of the
 * press on "publish", whenever it comes; the transfer itself stays in each app.
 */

/** What is asked about a video while its file goes up. */
export interface UploadDetails {
  title: string;
  description: string;
  visibility: common.Visibility;
  /** For CIRCLE: one of the caller's circles. */
  circleId: string;
  /** The person chose the audience; until then `visibility` is only what publishing offers first. */
  audienceChosen: boolean;
  /** For adults only. */
  adultsOnly: boolean;
  /** Published as soon as it can be. */
  publish: boolean;
  /** Whether it carries where its author was when they asked for that. */
  onMap: boolean;
  /** When they asked, in milliseconds. */
  askedAt: number;
}

/** The press on "publish". */
export function askToPublish(onMap: boolean): Partial<UploadDetails> {
  return { publish: true, onMap, askedAt: Date.now() };
}

export function newUploadDetails(): UploadDetails {
  return {
    title: "",
    description: "",
    visibility: common.Visibility.PUBLIC,
    circleId: "",
    audienceChosen: false,
    adultsOnly: false,
    publish: false,
    onMap: false,
    askedAt: 0,
  };
}

/** What is missing before the video can be published. */
export function uploadProblem(details: UploadDetails): "title" | "circle" | null {
  if (!details.title.trim()) return "title";
  if (details.visibility === common.Visibility.CIRCLE && !details.circleId) return "circle";
  return null;
}

/** What the draft is made with, or a later change of it: a draft keeps an audience only once it was chosen. */
function draftFields(details: UploadDetails) {
  const circle = details.visibility === common.Visibility.CIRCLE;
  const chosen = details.audienceChosen && !(circle && !details.circleId);
  return {
    title: details.title.trim(),
    description: details.description.trim(),
    adultsOnly: details.adultsOnly,
    ...(chosen && {
      visibility: details.visibility,
      circleId: circle ? details.circleId : "",
    }),
  };
}

/** What `now` says that `saved` did not, as `UpdateVideo` takes it. */
function draftChanges(saved: UploadDetails, now: UploadDetails) {
  const before = draftFields(saved);
  const after = draftFields(now);
  const audience =
    after.visibility !== undefined &&
    (after.visibility !== before.visibility || after.circleId !== before.circleId);
  const changes = {
    // A draft that has a title keeps it: it cannot be taken away again.
    ...(after.title && after.title !== before.title && { title: after.title }),
    ...(after.description !== before.description && { description: after.description }),
    ...(after.adultsOnly !== before.adultsOnly && { adultsOnly: after.adultsOnly }),
    ...(audience && { visibility: after.visibility, circleId: after.circleId }),
  };
  return Object.keys(changes).length > 0 ? changes : null;
}

/** Whether something was written that the draft does not have yet. */
export function uploadUnsaved(saved: UploadDetails | undefined, now: UploadDetails): boolean {
  return !saved || draftChanges(saved, now) !== null;
}

/** The draft an upload became, and what of the details it has. Plain data: an app may keep it in a file. */
export interface UploadedDraft {
  /** The video's UUID. */
  id: string;
  /** What the studio opens. */
  shortId: string;
  saved: UploadDetails;
}

type VideoClient = ClientSource<typeof video.VideoService>;

/** How many of the newest drafts are looked through for one whose creation went unanswered. */
const RECENT_DRAFTS = 10;

/** The video that already plays an upload: it was created, and the answer was lost on the way. */
async function draftOfUpload(
  client: VideoClient,
  channelId: string,
  assetId: string,
  signal?: AbortSignal,
): Promise<video.Video | undefined> {
  const { videos } = await client().listStudioVideos(
    { channelId, page: { limit: RECENT_DRAFTS } },
    { signal },
  );
  for (const { id } of videos) {
    const { video: item } = await client().getVideo({ videoId: id }, { signal });
    if (item?.studio?.assetId === assetId) return item;
  }
  return undefined;
}

async function createDraft(
  client: VideoClient,
  channelId: string,
  assetId: string,
  details: UploadDetails,
  signal?: AbortSignal,
): Promise<video.Video | undefined> {
  try {
    const answer = await client().createVideo(
      { channelId, assetId, ...draftFields(details) },
      { signal },
    );
    return answer.video;
  } catch (error) {
    if (errorReason(error) !== "ASSET_ALREADY_USED") throw error;
    const made = await draftOfUpload(client, channelId, assetId, signal);
    if (made) return made;
    throw error;
  }
}

/**
 * Brings the server to what the person wrote: makes the draft of an upload whose bytes are up (or
 * goes on with `draft`), saves what was changed since, and publishes once that is asked. `read`
 * gives the details as they are at that moment: what is typed or pressed while a request is on its
 * way counts too. The server publishes a video that is still being processed once it plays. Answers
 * the published video, or `null` when it stays a draft.
 */
export async function settleUpload({
  client,
  channelId,
  assetId,
  draft,
  read,
  onDraft,
  signal,
}: {
  client: VideoClient;
  channelId: string;
  assetId: string;
  draft: UploadedDraft | undefined;
  read(): UploadDetails;
  /** After every answer, so that a later attempt goes on from there; `item` is the answer. */
  onDraft(draft: UploadedDraft, item: video.Video): void;
  signal?: AbortSignal;
}): Promise<video.Video | null> {
  let current = draft;
  const answered = (item: video.Video | undefined, saved: UploadDetails): video.Video => {
    if (!item?.summary) throw new Error("the video came back empty");
    current = { id: item.summary.id, shortId: item.summary.shortId, saved };
    onDraft(current, item);
    return item;
  };
  if (!current) {
    const saved = read();
    answered(await createDraft(client, channelId, assetId, saved, signal), saved);
  }
  for (;;) {
    const now = read();
    const { id: videoId, saved } = current as UploadedDraft;
    const changes = draftChanges(saved, now);
    if (changes) {
      const answer = await client().updateVideo({ videoId, ...changes }, { signal });
      answered(answer.video, now);
      continue;
    }
    if (!now.publish) return null;
    const { visibility } = now;
    const answer = await client().publishVideo(
      {
        videoId,
        visibility,
        circleId: visibility === common.Visibility.CIRCLE ? now.circleId : "",
        onMap: stillThere(now.onMap, now.askedAt),
      },
      { signal },
    );
    return answered(answer.video, now);
  }
}

/** Where an upload stands, for the one line that says it and the one over the button. */
export type UploadStage =
  /** The file is going up. */
  | "uploading"
  /** It is up, and the server is told about it. */
  | "saving"
  /** The draft is there and its file is being made ready to play. */
  | "processing"
  | "ready"
  /** The file could not be used. */
  | "unusable"
  /** It stopped, with a reason and a way to try again. */
  | "failed";

export function uploadStage({
  failed,
  uploaded,
  item,
}: {
  failed: boolean;
  uploaded: boolean;
  /** The draft it became. */
  item: video.Video | undefined;
}): UploadStage {
  if (failed) return "failed";
  if (!uploaded) return "uploading";
  switch (item?.summary?.processing) {
    case undefined:
      return "saving";
    case video.ProcessingState.FAILED:
      return "unusable";
    case video.ProcessingState.READY:
      return "ready";
    default:
      return "processing";
  }
}

/** What can stand at the button, beside what is missing: the words' keys in `video`. */
export const UPLOAD_NOTES = [
  "studio.upload.note.before",
  "studio.upload.note.whenReady",
  "studio.upload.note.ready",
  "studio.upload.note.unusable",
  "studio.toast.published",
] as const;

/**
 * What is said at the button. A video that is ready waits for nothing: until the server has
 * published it, only its author sees it, also while it is being asked to.
 */
export function uploadNote({
  stage,
  publish,
  published,
}: {
  stage: UploadStage;
  /** Publishing was asked for. */
  publish: boolean;
  /** The server said that it is out. */
  published: boolean;
}): (typeof UPLOAD_NOTES)[number] {
  if (published) return "studio.toast.published";
  if (stage === "unusable") return "studio.upload.note.unusable";
  if (stage === "ready") return "studio.upload.note.ready";
  return publish ? "studio.upload.note.whenReady" : "studio.upload.note.before";
}
