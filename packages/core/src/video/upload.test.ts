import { Code, ConnectError, common, create, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  askToPublish,
  newUploadDetails,
  settleUpload,
  type UploadDetails,
  type UploadedDraft,
  uploadNote,
  uploadProblem,
  uploadStage,
  uploadUnsaved,
} from "./upload";

const { Visibility } = common;
const { ProcessingState } = video;

const made = (id = "v1", assetId = "asset-1") =>
  create(video.VideoSchema, { summary: { id, shortId: `s-${id}` }, studio: { assetId } });

/** The server; `during` runs while a call is on its way. */
function server(during: Partial<Record<string, () => void>> = {}, answers: object = {}) {
  const calls: [string, Record<string, unknown>][] = [];
  const call = (name: string) => async (request: Record<string, unknown>) => {
    calls.push([name, request]);
    during[name]?.();
    return { video: made() };
  };
  const service = {
    createVideo: call("create"),
    updateVideo: call("update"),
    publishVideo: call("publish"),
    ...answers,
  };
  return { calls, client: () => service as never };
}

function job(over: Partial<UploadDetails> = {}) {
  const state = {
    details: { ...newUploadDetails(), ...over },
    draft: undefined as UploadedDraft | undefined,
  };
  const settle = (client: () => never) =>
    settleUpload({
      client,
      channelId: "c1",
      assetId: "asset-1",
      draft: state.draft,
      read: () => state.details,
      onDraft: (draft) => {
        state.draft = draft;
      },
    });
  return { state, settle };
}

describe("settleUpload", () => {
  it("makes a draft without a title, and publishes nothing by itself", async () => {
    const { calls, client } = server();
    await job().settle(client);
    // An audience nobody chose is not written down: a draft is private.
    expect(calls).toEqual([
      [
        "create",
        { channelId: "c1", assetId: "asset-1", title: "", description: "", adultsOnly: false },
      ],
    ]);
  });

  it("publishes for the audience shown once that was asked", async () => {
    const { calls, client } = server();
    await job({ title: " 文化祭 ", publish: true }).settle(client);
    expect(calls.map(([name]) => name)).toEqual(["create", "publish"]);
    expect(calls[0]?.[1]).toMatchObject({ title: "文化祭" });
    expect(calls[1]?.[1]).toEqual({
      videoId: "v1",
      visibility: Visibility.PUBLIC,
      circleId: "",
      onMap: false,
    });
  });

  it("says where its author was only while they can be taken to be there", async () => {
    for (const [minutes, onMap] of [
      [1, true],
      [30, false],
    ] as const) {
      const { calls, client } = server();
      const askedAt = Date.now() - minutes * 60_000;
      await job({ title: "文化祭", ...askToPublish(true), askedAt }).settle(client);
      expect(calls.at(-1)?.[1]).toMatchObject({ onMap });
    }
  });

  it("takes along what is typed and pressed while the draft is made", async () => {
    const { state, settle } = job();
    const { calls, client } = server({
      create: () => {
        state.details = {
          ...state.details,
          title: "文化祭",
          visibility: Visibility.CIRCLE,
          circleId: "k1",
          audienceChosen: true,
          publish: true,
        };
      },
    });
    await settle(client);
    expect(calls.slice(1)).toEqual([
      ["update", { videoId: "v1", title: "文化祭", visibility: Visibility.CIRCLE, circleId: "k1" }],
      ["publish", { videoId: "v1", visibility: Visibility.CIRCLE, circleId: "k1", onMap: false }],
    ]);
  });

  it("goes on from the draft there is, saving only what changed", async () => {
    const { state, settle } = job({ title: "文化祭" });
    await settle(server().client);
    const again = server();
    await settle(again.client);
    expect(again.calls).toEqual([]);
    state.details = { ...state.details, title: "", description: "1日目" };
    expect(uploadUnsaved(state.draft?.saved, state.details)).toBe(true);
    await settle(again.client);
    expect(again.calls).toEqual([["update", { videoId: "v1", description: "1日目" }]]);
    expect(uploadUnsaved(state.draft?.saved, state.details)).toBe(false);
  });

  it("finds the draft whose creation went unanswered, and publishes that one", async () => {
    const { calls, client } = server(
      {},
      {
        createVideo: async () => {
          throw new ConnectError("used", Code.AlreadyExists, {
            "x-tokuly-error": "ASSET_ALREADY_USED",
          });
        },
        listStudioVideos: async () => ({ videos: [{ id: "other" }, { id: "v7" }] }),
        getVideo: async ({ videoId }: { videoId: string }) => ({
          video: made(videoId, videoId === "v7" ? "asset-1" : "asset-9"),
        }),
      },
    );
    await job({ title: "文化祭", publish: true }).settle(client);
    expect(calls).toEqual([
      ["publish", { videoId: "v7", visibility: Visibility.PUBLIC, circleId: "", onMap: false }],
    ]);
  });
});

it("asks for a title and, for a circle, which one", () => {
  const details = newUploadDetails();
  expect(details.visibility).toBe(Visibility.PUBLIC);
  expect(uploadProblem(details)).toBe("title");
  expect(uploadProblem({ ...details, title: "文化祭" })).toBeNull();
  expect(uploadProblem({ ...details, title: "文化祭", visibility: Visibility.CIRCLE })).toBe(
    "circle",
  );
});

it("says where an upload stands", () => {
  const item = (processing: video.ProcessingState) =>
    create(video.VideoSchema, { summary: { processing } });
  const stage = (over: Partial<Parameters<typeof uploadStage>[0]>) =>
    uploadStage({ failed: false, uploaded: true, item: undefined, ...over });
  expect(stage({ uploaded: false })).toBe("uploading");
  expect(stage({})).toBe("saving");
  expect(stage({ item: item(ProcessingState.PROCESSING) })).toBe("processing");
  expect(stage({ item: item(ProcessingState.READY) })).toBe("ready");
  expect(stage({ item: item(ProcessingState.FAILED) })).toBe("unusable");
  expect(stage({ failed: true })).toBe("failed");
});

it("says of a ready video that it is not out yet until it is, never that it waits to be ready", () => {
  const note = (over: Partial<Parameters<typeof uploadNote>[0]>) =>
    uploadNote({ stage: "processing", publish: false, published: false, ...over });
  expect(note({})).toBe("studio.upload.note.before");
  expect(note({ publish: true })).toBe("studio.upload.note.whenReady");
  expect(note({ stage: "ready" })).toBe("studio.upload.note.ready");
  expect(note({ stage: "ready", publish: true })).toBe("studio.upload.note.ready");
  expect(note({ stage: "ready", publish: true, published: true })).toBe("studio.toast.published");
  expect(note({ stage: "unusable", publish: true })).toBe("studio.upload.note.unusable");
});
