import { Code, ConnectError, common, create, media, video } from "@tokuly/api";
import { newUploadDetails } from "@tokuly/core/video";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { putFile } from "#/platform/transfer";
import {
  discardPost,
  editVideoPost,
  type Post,
  publishVideoPost,
  runPost,
  submitPost,
  usePosts,
  watchPost,
} from "../posts";

// The edges: the device's file transfer and the API object of the active account.
jest.mock("#/platform/transfer", () => ({
  keepFile: jest.fn(async (_post: string, uri: string) => ({ uri: `kept:${uri}`, size: 10 })),
  forgetFiles: jest.fn(),
  forgetStrayFiles: jest.fn(),
  readQueue: jest.fn(async () => []),
  writeQueue: jest.fn(),
  slicePart: jest.fn(),
  deleteFile: jest.fn(),
  putFile: jest.fn(async () => {}),
}));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

/** A video still being processed once its upload is complete: a draft is made all the same. */
const PROCESSING = create(media.AssetSchema, {
  id: "asset-1",
  status: media.AssetStatus.PROCESSING,
});

const VIDEO = { summary: { id: "v1", shortId: "short1" }, studio: { assetId: "asset-1" } };

function account(name: string, answers: Record<string, () => unknown> = {}) {
  const calls: { method: string; request?: unknown }[] = [];
  const record = (method: string, answer: () => unknown) => async (request: unknown) => {
    calls.push({ method, request });
    return answer();
  };
  const mediaService = {
    createUpload: record("createUpload", () => ({
      uploadId: `${name}-upload`,
      assetId: "asset-1",
      putUrl: "https://store/put",
      putHeaders: {},
    })),
    completeUpload: record("completeUpload", () => ({ asset: PROCESSING })),
  };
  const answer = (method: string, fallback: unknown) =>
    record(method, () => (answers[method] ? answers[method]() : fallback));
  const videoService = {
    createVideo: answer("createVideo", { video: VIDEO }),
    updateVideo: answer("updateVideo", { video: VIDEO }),
    publishVideo: answer("publishVideo", {
      video: { summary: { ...VIDEO.summary, status: video.VideoStatus.SCHEDULED } },
    }),
    deleteVideo: answer("deleteVideo", {}),
    listStudioVideos: answer("listStudioVideos", { videos: [{ id: "v1" }] }),
    getVideo: answer("getVideo", { video: VIDEO }),
  };
  const object = {
    service: (service: { typeName: string }) =>
      service.typeName === media.MediaService.typeName ? mediaService : videoService,
  };
  return { object, calls };
}

function signIn(sessionId: string, apiObject: object) {
  jest.mocked(api).mockReturnValue(apiObject as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: { id: `user-${sessionId}` } } as never },
  });
}

const words = { title: "文化祭", description: "1日目", adultsOnly: false };
const draft = { channelId: "ch1", ...newUploadDetails(), ...words };
const refuse = (reason: string) => () => {
  throw new ConnectError(reason, Code.InvalidArgument, new Headers({ "x-tokuly-error": reason }));
};
const only = (): Post => usePosts.getState().posts[0]!;
const methods = (calls: { method: string }[]) => calls.map((call) => call.method);
/** Lets what is under way run until it waits for something. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
const file = {
  uri: "file:///clip.mp4",
  kind: "video" as const,
  name: "clip.mp4",
  contentType: "video/mp4",
};

beforeEach(() => {
  jest.clearAllMocks();
  usePosts.setState({ posts: [] });
});

describe("a video upload", () => {
  it("makes a draft once the bytes are in, without waiting for processing", async () => {
    const a = account("a");
    signIn("A", a.object);
    const id = await submitPost({ kind: "video", videoDraft: draft }, [file]);
    await runPost(id);

    expect(a.calls.map((call) => call.method)).toEqual([
      "createUpload",
      "completeUpload",
      "createVideo",
    ]);
    expect(a.calls[0]?.request).toMatchObject({ purpose: media.AssetPurpose.VIDEO });
    expect(a.calls[2]?.request).toEqual({ channelId: "ch1", assetId: "asset-1", ...words });
    // The studio opens the draft by its short ID.
    expect(usePosts.getState().posts[0]).toMatchObject({ status: "done", resultId: "short1" });
  });

  it("finds the draft made before a lost answer", async () => {
    const a = account("a", { createVideo: refuse("ASSET_ALREADY_USED") });
    signIn("A", a.object);
    const id = await submitPost({ kind: "video", videoDraft: draft }, [file]);
    await runPost(id);
    expect(only()).toMatchObject({ status: "done", resultId: "short1" });
  });

  it("publishes once the bytes are in, with what was written while they went up", async () => {
    const a = account("a");
    signIn("A", a.object);
    let finishPut = () => {};
    jest.mocked(putFile).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishPut = resolve;
        }),
    );
    const id = await submitPost(
      { kind: "video", videoDraft: { channelId: "ch1", ...newUploadDetails() } },
      [file],
    );
    await settled();
    editVideoPost(id, words);
    publishVideoPost(id, true);
    expect(methods(a.calls)).toEqual(["createUpload"]);
    finishPut();
    await runPost(id);
    expect(a.calls.slice(2)).toEqual([
      { method: "createVideo", request: { channelId: "ch1", assetId: "asset-1", ...words } },
      {
        method: "publishVideo",
        request: { videoId: "v1", visibility: common.Visibility.PUBLIC, circleId: "", onMap: true },
      },
    ]);
    expect(only()).toMatchObject({ status: "done", resultId: "short1", published: "whenReady" });
  });

  it("waits as a draft while its page is open, and takes the last of it along when that is left", async () => {
    const a = account("a");
    signIn("A", a.object);
    const id = await submitPost({ kind: "video", videoDraft: draft }, [file]);
    const left = jest.fn();
    const leave = watchPost(id, left);
    await runPost(id);
    expect(only()).toMatchObject({ status: "waiting", draft: { id: "v1" } });

    editVideoPost(id, { title: "文化祭 1日目" });
    leave();
    await settled();
    await runPost(id);
    expect(a.calls.at(-1)).toEqual({
      method: "updateVideo",
      request: { videoId: "v1", title: "文化祭 1日目" },
    });
    expect(only().status).toBe("done");
    expect(only().published).toBeUndefined();
    // It says so when it is done, not that it goes on.
    expect(left).not.toHaveBeenCalled();
  });

  it("does not publish by itself after a refusal", async () => {
    const a = account("a", { publishVideo: refuse("CIRCLE_NOT_FOUND") });
    signIn("A", a.object);
    const id = await submitPost({ kind: "video", videoDraft: { ...draft, publish: true } }, [file]);
    await runPost(id);
    expect(only()).toMatchObject({ status: "failed", videoDraft: { publish: false } });
    a.calls.length = 0;
    await runPost(id);
    expect(a.calls).toEqual([]);
    expect(only().status).toBe("done");
  });

  it("is given up with the draft it became, and stays when that could not be deleted", async () => {
    let refused = true;
    const a = account("a", {
      deleteVideo: () => {
        if (refused) throw new ConnectError("offline", Code.Unavailable);
        return {};
      },
    });
    signIn("A", a.object);
    const id = await submitPost({ kind: "video", videoDraft: draft }, [file]);
    watchPost(id, jest.fn());
    await runPost(id);
    await expect(discardPost(id)).rejects.toThrow();
    expect(only().status).toBe("interrupted");
    refused = false;
    await discardPost(id);
    expect(a.calls.at(-1)).toEqual({ method: "deleteVideo", request: { videoId: "v1" } });
    expect(usePosts.getState().posts).toEqual([]);
  });

  it("never makes the draft as another account", async () => {
    const a = account("a");
    const b = account("b");
    signIn("A", a.object);
    let finishPut = () => {};
    jest.mocked(putFile).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishPut = resolve;
        }),
    );
    const id = await submitPost({ kind: "video", videoDraft: draft }, [file]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    signIn("B", b.object);
    finishPut();
    await runPost(id);

    expect(usePosts.getState().posts[0]?.status).toBe("paused");
    expect(a.calls.map((call) => call.method)).toEqual(["createUpload"]);
    expect(b.calls).toEqual([]);

    // A is back: it goes on where it stopped, as A.
    const again = account("a");
    signIn("A", again.object);
    await runPost(id);
    expect(again.calls.map((call) => call.method)).toEqual(["completeUpload", "createVideo"]);
    expect(b.calls).toEqual([]);
  });
});
