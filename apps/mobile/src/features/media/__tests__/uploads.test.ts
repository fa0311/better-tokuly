import { Code, ConnectError } from "@connectrpc/connect";
import { common, create, media } from "@tokuly/api";
import * as v from "valibot";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import {
  forgetFiles,
  keepFile,
  putFile,
  readQueue,
  slicePart,
  writeQueue,
} from "#/platform/transfer";
import {
  type Post,
  pauseRunning,
  resumeInterrupted,
  resumePosts,
  runPost,
  submitPost,
  usePosts,
} from "../posts";
import { uploadFile } from "../upload";

// The edges: the device's file transfer and the API object of the active account.
jest.mock("#/platform/transfer", () => ({
  keepFile: jest.fn(async (_post: string, uri: string) => ({ uri: `kept:${uri}`, size: 10 })),
  forgetFiles: jest.fn(),
  forgetStrayFiles: jest.fn(),
  readQueue: jest.fn(async () => []),
  writeQueue: jest.fn(),
  slicePart: jest.fn(async (_uri: string, offset: number) => `part@${offset}`),
  deleteFile: jest.fn(),
  putFile: jest.fn(async () => {}),
}));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

// Playable is enough: nothing waits for the rest of a video.
const PLAYABLE = create(media.AssetSchema, { id: "asset-1", status: media.AssetStatus.PLAYABLE });

/** A fake API object of one account: the media and story services, recording every call. */
function account(name: string) {
  const calls: string[] = [];
  const record =
    <T>(method: string, answer: (request: never) => T) =>
    async (request: never) => {
      calls.push(method);
      return answer(request);
    };
  const mediaService = {
    createUpload: record("createUpload", () => ({
      uploadId: `${name}-upload`,
      assetId: "asset-1",
      putUrl: "https://store/put",
      putHeaders: {},
      maxDurationSeconds: 60,
    })),
    getUploadParts: record("getUploadParts", (request: { partNumbers: number[] }) => ({
      completedPartNumbers: request.partNumbers.length === 0 ? [1] : [],
      parts: request.partNumbers.map((part) => ({
        partNumber: part,
        putUrl: `https://store/${part}`,
      })),
    })),
    completeUpload: record("completeUpload", () => ({ asset: PLAYABLE })),
    getAsset: record("getAsset", () => ({ asset: PLAYABLE })),
  };
  const storyService = {
    createStory: record("createStory", (request: { idempotencyKey: string }) => ({
      story: { id: `story-of-${request.idempotencyKey}` },
    })),
  };
  const object = {
    service: (service: { typeName: string }) =>
      service.typeName === media.MediaService.typeName ? mediaService : storyService,
  };
  return { object, calls, storyService };
}

function signIn(sessionId: string, apiObject: object) {
  jest.mocked(api).mockReturnValue(apiObject as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: { id: `user-${sessionId}` } } as never },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  usePosts.setState({ posts: [] });
});

describe("a story with a shared thing", () => {
  const url = "https://tokuly.test/notes/1";
  const created = () => {
    const createStory = jest.fn(async (_request: object, _options?: object) => ({
      story: { id: "s" },
    }));
    signIn("A", {
      ...account("a").object,
      service: () => ({ createStory }),
    } as never);
    return createStory;
  };

  it("needs no file, and is sent in its place among them", async () => {
    const createStory = created();
    const id = await submitPost(
      {
        kind: "story",
        story: {
          title: "",
          items: [{ thingUrl: url, caption: "みて！" }],
          visibility: common.Visibility.FRIENDS,
          chosenUserIds: [],
        },
      },
      [],
    );
    await runPost(id);
    expect(createStory.mock.calls[0]?.[0]).toMatchObject({
      items: [{ content: { case: "thingUrl", value: url }, caption: "みて！" }],
    });
  });

  it.each([
    [1, [], common.Visibility.FRIENDS],
    [2, ["friend-1"], common.Visibility.CHOSEN],
  ])(
    "reads a story the queue kept from an earlier version (%s)",
    async (audience, people, visibility) => {
      const createStory = created();
      jest.mocked(readQueue).mockImplementationOnce(async (schema) => [
        v.parse(schema as never, {
          id: "old",
          sessionId: "A",
          kind: "story",
          story: { title: "", captions: ["うみ"], audience, audienceUserIds: people },
          media: [{ kind: "image", upload: {}, assetId: "asset-1" }],
          status: "interrupted",
          createdAt: Date.now(),
        }),
      ]);
      await resumePosts(new Set(["A"]));
      await runPost("old");
      expect(createStory.mock.calls[0]?.[0]).toMatchObject({
        items: [{ content: { case: "assetId", value: "asset-1" }, caption: "うみ" }],
        visibility,
        chosenUserIds: people,
      });
    },
  );
});

describe("uploads", () => {
  it("resumes interrupted posts only when the network comes back", async () => {
    const a = account("a");
    signIn("A", a.object);
    const held = (id: string, status: Post["status"]): Post => ({
      id,
      sessionId: "A",
      kind: "story",
      story: {
        title: "",
        items: [{ caption: "" }],
        visibility: common.Visibility.FRIENDS,
        chosenUserIds: [],
      },
      media: [
        {
          kind: "image",
          upload: { uri: "kept:photo", name: "photo.jpg", contentType: "image/jpeg", size: 10 },
          assetId: "asset-1",
        },
      ],
      status,
      progress: 1,
      createdAt: 1,
    });
    usePosts.setState({ posts: [held("again", "interrupted"), held("refused", "failed")] });

    resumeInterrupted();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(usePosts.getState().posts).toEqual([
      expect.objectContaining({ id: "again", status: "done" }),
      expect.objectContaining({ id: "refused", status: "failed" }),
    ]);
    expect(a.calls).toEqual(["createStory"]);
  });

  it("tells how the asset is until it is ready, and stops once the account is another", async () => {
    const a = account("a");
    const waiting = create(media.AssetSchema, {
      id: "asset-1",
      status: media.AssetStatus.PROCESSING,
      progress: 99,
      check: media.AssetCheck.WAITING,
    });
    const updates = [waiting, PLAYABLE];
    const service = {
      ...a.object.service(media.MediaService),
      completeUpload: async () => ({ asset: waiting }),
      async *watchAsset() {
        for (const asset of updates) yield { asset };
      },
    };
    const object = { service: () => service };
    signIn("A", object);
    const start = () => {
      const seen: media.Asset[] = [];
      const upload = uploadFile(
        { sessionId: "A", userId: "user-A", api: object as never },
        media.AssetPurpose.STORY,
        { uri: "file:///a.jpg", name: "a.jpg", contentType: "image/jpeg", size: 10 },
        {
          until: "ready",
          save: () => {},
          onProgress: () => {},
          onUpdate: (asset) => {
            seen.push(asset);
            if (seen.length === 1 && updates.length === 1) signIn("B", object);
          },
          signal: new AbortController().signal,
        },
      );
      return { seen, upload };
    };
    const first = start();
    expect((await first.upload).status).toBe(media.AssetStatus.PLAYABLE);
    expect(first.seen).toEqual([waiting, PLAYABLE]);

    updates.pop();
    updates.push(waiting);
    updates.shift();
    await expect(start().upload).rejects.toThrow("the account changed");
  });

  it("resume a multipart upload with the parts the store does not hold yet", async () => {
    const a = account("a");
    signIn("A", a.object);
    const asset = await uploadFile(
      { sessionId: "A", userId: "user-A", api: a.object as never },
      media.AssetPurpose.STORY,
      {
        uri: "file:///video.mp4",
        name: "video.mp4",
        contentType: "video/mp4",
        size: 10,
        uploadId: "a-upload",
        assetId: "asset-1",
        partSize: 4,
        partCount: 3,
      },
      {
        until: "ready",
        save: () => {},
        onProgress: () => {},
        signal: new AbortController().signal,
      },
    );
    expect(asset.id).toBe("asset-1");
    // Part 1 was in the store already: parts 2 (4 bytes from 4) and 3 (the last 2 bytes) go up.
    expect(jest.mocked(slicePart).mock.calls).toEqual([
      ["file:///video.mp4", 4, 4],
      ["file:///video.mp4", 8, 2],
    ]);
    expect(jest.mocked(putFile).mock.calls.map((call) => call[0])).toEqual([
      "https://store/2",
      "https://store/3",
    ]);
    expect(a.calls).not.toContain("createUpload");
    expect(a.calls.at(-1)).toBe("completeUpload");
  });

  it("attach a short's own picture as its cover, once it is processed", async () => {
    const created: { purpose: media.AssetPurpose }[] = [];
    const createShort = jest.fn(async () => ({ short: { id: "short-1" } }));
    const mediaService = {
      createUpload: async (request: { purpose: media.AssetPurpose }) => {
        created.push(request);
        const id = `asset-${created.length}`;
        return { uploadId: id, assetId: id, putUrl: "https://store/put", putHeaders: {} };
      },
      completeUpload: async ({ uploadId }: { uploadId: string }) => ({
        asset: create(media.AssetSchema, { id: uploadId, status: media.AssetStatus.READY }),
      }),
    };
    signIn("A", {
      service: (service: { typeName: string }) =>
        service.typeName === media.MediaService.typeName ? mediaService : { createShort },
    });
    const id = await submitPost(
      {
        kind: "short",
        short: {
          caption: "",
          visibility: common.Visibility.FRIENDS,
          circleId: "",
          commentsEnabled: true,
          cover: { kind: "image" },
        },
      },
      [
        { uri: "v", kind: "video", name: "v.mp4", contentType: "video/mp4" },
        { uri: "c", kind: "image", name: "c.jpg", contentType: "image/jpeg" },
      ],
    );
    await runPost(id);
    expect(created.map(({ purpose }) => purpose)).toEqual([
      media.AssetPurpose.SHORT,
      media.AssetPurpose.THUMBNAIL,
    ]);
    expect(createShort).toHaveBeenCalledWith(
      expect.objectContaining({
        assetId: "asset-1",
        cover: { cover: { case: "assetId", value: "asset-2" } },
      }),
      expect.anything(),
    );
  });

  describe("a short posted from a clip", () => {
    const used = new ConnectError("used", Code.AlreadyExists, {
      "x-tokuly-error": "ASSET_ALREADY_USED",
    });
    const post = async (createShort: jest.Mock) => {
      signIn("A", { service: () => ({ createShort }) });
      const id = await submitPost(
        {
          kind: "short",
          short: {
            caption: "",
            visibility: common.Visibility.FRIENDS,
            circleId: "",
            commentsEnabled: true,
            clip: { id: "clip-1", assetId: "clip-media" },
          },
        },
        [],
      );
      await runPost(id);
      return () => usePosts.getState().posts.find((entry) => entry.id === id);
    };

    it("plays the clip's media and names it, with nothing to upload", async () => {
      const createShort = jest.fn(async () => ({ short: { id: "short-1" } }));
      const now = await post(createShort);
      expect(createShort).toHaveBeenCalledWith(
        expect.objectContaining({
          assetId: "clip-media",
          source: { type: common.SubjectType.CLIP, id: "clip-1" },
        }),
        expect.anything(),
      );
      expect(now()?.status).toBe("done");
    });

    it("says so when the clip was posted before, again on a retry", async () => {
      const now = await post(jest.fn().mockRejectedValue(used));
      expect(now()?.status).toBe("failed");
      await runPost(now()!.id);
      expect(now()?.status).toBe("failed");
    });

    it("is done when only the answer to it was lost", async () => {
      const now = await post(
        jest.fn().mockRejectedValueOnce(new Error("offline")).mockRejectedValue(used),
      );
      expect(now()?.status).toBe("interrupted");
      await runPost(now()!.id);
      expect(now()?.status).toBe("done");
    });
  });

  it("never attach a story started as one account as another", async () => {
    const a = account("a");
    const b = account("b");
    signIn("A", a.object);
    // The bytes are on their way when another account takes over.
    let finishPut = () => {};
    jest.mocked(putFile).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishPut = resolve;
        }),
    );
    const id = await submitPost(
      {
        kind: "story",
        story: {
          title: "",
          items: [{ caption: "" }],
          visibility: common.Visibility.FRIENDS,
          chosenUserIds: [],
        },
      },
      [{ uri: "file:///photo.jpg", kind: "image", name: "photo.jpg", contentType: "image/jpeg" }],
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(putFile).toHaveBeenCalledTimes(1);
    signIn("B", b.object);
    finishPut();
    await runPost(id);

    expect(usePosts.getState().posts[0]?.status).toBe("paused");
    expect(a.calls).toEqual(["createUpload"]);
    expect(b.calls).toEqual([]);
    // As B, the post is not B's to run.
    await runPost(id);
    expect(b.calls).toEqual([]);

    // A is back (a new API object for the same session): the post goes on where it stopped, as A.
    const again = account("a");
    signIn("A", again.object);
    await runPost(id);
    expect(again.calls).toEqual(["completeUpload", "createStory"]);
    expect(b.calls).toEqual([]);
    expect(usePosts.getState().posts[0]).toMatchObject({
      status: "done",
      resultId: `story-of-${id}`,
    });
  });

  it("stop what is running before the account leaves", async () => {
    const a = account("a");
    signIn("A", a.object);
    jest.mocked(putFile).mockImplementationOnce(
      (_url, _uri, _headers, _progress, signal) =>
        new Promise<void>((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("AbortError")));
        }),
    );
    await submitPost(
      {
        kind: "story",
        story: {
          title: "",
          items: [{ caption: "" }],
          visibility: common.Visibility.FRIENDS,
          chosenUserIds: [],
        },
      },
      [{ uri: "file:///photo.jpg", kind: "image", name: "photo.jpg", contentType: "image/jpeg" }],
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    // What the feature's `beforeLeave` runs; the switch happens only once it is done.
    await pauseRunning();
    signIn("B", account("b").object);
    expect(usePosts.getState().posts[0]?.status).toBe("paused");
    expect(a.calls).toEqual(["createUpload"]);
  });

  it("abort creating the story when the account leaves, and create it once with the same key later", async () => {
    const a = account("a");
    signIn("A", a.object);
    // The story is being created when the switch comes: the request must not outlive the account.
    const keys: string[] = [];
    let aborted = false;
    a.storyService.createStory = (async (
      request: { idempotencyKey: string },
      options: { signal: AbortSignal },
    ) => {
      keys.push(request.idempotencyKey);
      await new Promise((_resolve, reject) =>
        options.signal.addEventListener("abort", () => {
          aborted = true;
          reject(new Error("aborted"));
        }),
      );
    }) as never;
    const id = await submitPost(
      {
        kind: "story",
        story: {
          title: "",
          items: [{ caption: "" }],
          visibility: common.Visibility.FRIENDS,
          chosenUserIds: [],
        },
      },
      [{ uri: "file:///photo.jpg", kind: "image", name: "photo.jpg", contentType: "image/jpeg" }],
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(usePosts.getState().posts[0]?.status).toBe("posting");
    await pauseRunning();
    expect(aborted).toBe(true);
    expect(usePosts.getState().posts[0]?.status).toBe("paused");

    // Back as A: created once, with the same idempotency key.
    const again = account("a");
    signIn("A", again.object);
    await runPost(id);
    expect(again.calls).toEqual(["createStory"]);
    expect(keys).toEqual([id]);
    expect(usePosts.getState().posts[0]).toMatchObject({
      status: "done",
      resultId: `story-of-${id}`,
    });
  });

  it("cleans up once every copy settles when preparation fails", async () => {
    const a = account("a");
    signIn("A", a.object);
    let finishSlowCopy = () => {};
    let slowCopySettled = false;
    const slowCopy = new Promise<{ uri: string; size: number }>((resolve) => {
      finishSlowCopy = () => {
        slowCopySettled = true;
        resolve({ uri: "kept:slow", size: 10 });
      };
    });
    jest.mocked(keepFile).mockImplementation((_post, uri) => {
      if (uri.includes("gone")) return Promise.reject(new Error("provider took it back"));
      return slowCopy;
    });

    const submission = submitPost(
      {
        kind: "story",
        story: {
          title: "",
          items: [{ caption: "" }, { caption: "" }],
          visibility: common.Visibility.FRIENDS,
          chosenUserIds: [],
        },
      },
      [
        { uri: "file:///gone.jpg", kind: "image", name: "gone.jpg", contentType: "image/jpeg" },
        { uri: "file:///slow.jpg", kind: "image", name: "slow.jpg", contentType: "image/jpeg" },
      ],
    );
    const failed = expect(submission).rejects.toThrow("provider took it back");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(forgetFiles).not.toHaveBeenCalled();

    finishSlowCopy();
    await failed;
    expect(slowCopySettled).toBe(true);
    expect(forgetFiles).toHaveBeenCalledTimes(1);
    expect(forgetFiles).toHaveBeenCalledWith(jest.mocked(keepFile).mock.calls[0]?.[0]);
    expect(usePosts.getState().posts).toEqual([]);
    expect(writeQueue).not.toHaveBeenCalled();
    expect(a.calls).toEqual([]);
  });
});
