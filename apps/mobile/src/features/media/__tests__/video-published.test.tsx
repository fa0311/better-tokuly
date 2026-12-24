import { QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react-native";
import { create, media, video } from "@tokuly/api";
import { draftFrom, newUploadDetails, videoKeys } from "@tokuly/core/video";
import { router } from "expo-router";
import { AppState } from "react-native";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import PostsBackground from "../background";
import {
  editVideoPost,
  publishVideoPost,
  runPost,
  submitPost,
  usePosts,
  watchPost,
} from "../posts";

// The edges: the device's file transfer, its network state and the API object of the active account.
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
jest.mock("expo-network", () => ({ addNetworkStateListener: () => ({ remove: () => {} }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

const aVideo = (change: { title?: string; description?: string; status?: video.VideoStatus }) =>
  create(video.VideoSchema, {
    summary: {
      id: "v1",
      shortId: "short1",
      title: change.title ?? "",
      status: change.status ?? video.VideoStatus.DRAFT,
    },
    description: change.description ?? "",
    studio: { assetId: "asset-1" },
  });

/** The server's side of one video: it answers with the video as it is after each call. */
function serve() {
  let held = aVideo({});
  const services: Record<string, object> = {
    [media.MediaService.typeName]: {
      createUpload: async () => ({
        uploadId: "u",
        assetId: "asset-1",
        putUrl: "https://store/put",
      }),
      completeUpload: async () => ({
        asset: create(media.AssetSchema, { id: "asset-1", status: media.AssetStatus.PROCESSING }),
      }),
    },
    [video.VideoService.typeName]: {
      createVideo: async () => ({ video: held }),
      updateVideo: async (request: { title: string; description: string }) => {
        held = aVideo(request);
        return { video: held };
      },
      publishVideo: async () => {
        held = aVideo({
          title: held.summary?.title,
          description: held.description,
          status: video.VideoStatus.PUBLISHED,
        });
        return { video: held };
      },
    },
  };
  jest.mocked(api).mockReturnValue({
    service: (service: { typeName: string }) => services[service.typeName],
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "A", me: { user: { id: "user-A" } } as never },
  });
}

it("opens the studio's editor on the video as it was published, not as the upload page read it", async () => {
  AppState.currentState = "active";
  serve();
  const queryClient = testQueryClient();
  await render(
    <QueryClientProvider client={queryClient}>
      <PostsBackground />
    </QueryClientProvider>,
  );
  const id = await submitPost(
    { kind: "video", videoDraft: { channelId: "ch1", ...newUploadDetails() } },
    [{ uri: "file:///clip.mp4", kind: "video", name: "clip.mp4", contentType: "video/mp4" }],
  );
  watchPost(id, jest.fn());
  await runPost(id);
  expect(usePosts.getState().posts[0]?.status).toBe("waiting");
  // The upload page read the draft before anything was written about it.
  const key = videoKeys.video("short1");
  queryClient.setQueryData(key, aVideo({}));

  /** What the editor's form starts from when it opens. */
  let form: ReturnType<typeof draftFrom> | undefined;
  jest.mocked(router.replace).mockImplementation(() => {
    form = draftFrom(queryClient.getQueryData<video.Video>(key)!);
  });
  editVideoPost(id, { title: "文化祭", description: "1日目" });
  publishVideoPost(id, false);

  await waitFor(() => expect(router.replace).toHaveBeenCalled());
  expect(form).toMatchObject({ title: "文化祭", description: "1日目" });
});
