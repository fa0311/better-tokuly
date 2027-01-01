import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { common, create, media, notes } from "@tokuly/api";
import { LONG_CHECK_MS } from "@tokuly/core/media";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PhotoStrip } from "#/features/media/photo-strip";
import type { PendingPhoto } from "#/features/media/photos";
import { NoteMedia } from "#/features/notes/media";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { OwnFace } from "../being-checked";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
// The native picture reports that it did not load; the last one drawn is told so here.
let mockFail: (() => void) | undefined;
jest.mock("expo-image", () => ({
  Image: ({ onError }: { onError?: () => void }) => {
    mockFail = onError;
    return null;
  },
}));

const picture = create(common.ImageSchema, {
  assetId: "asset-1",
  url: "https://media.test/asset-1.webp",
  width: 400,
  height: 300,
});
const note = create(notes.NoteSchema, {
  id: "note-1",
  author: { id: "user-1", handle: "sakura" },
  attachments: [
    { assetId: "asset-1", kind: media.AssetKind.IMAGE, url: picture.url, image: picture },
  ],
});
const getAsset = jest.fn();
const client = testQueryClient();
const show = (what: ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider client={client}>{what}</QueryClientProvider>
    </SafeAreaProvider>,
  );
const breakPicture = () => act(async () => mockFail?.());

beforeEach(() => {
  client.clear();
  getAsset.mockReset().mockResolvedValue({
    asset: create(media.AssetSchema, {
      id: "asset-1",
      status: media.AssetStatus.READY,
      check: media.AssetCheck.WITHHELD,
    }),
  });
  jest.mocked(api).mockReturnValue({ service: () => ({ getAsset }) } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "user-1" } } },
  } as never);
});

it("says to its poster that a picture is being checked, once it does not load", async () => {
  await show(<NoteMedia note={note} />);
  expect(getAsset).not.toHaveBeenCalled();
  await breakPicture();
  expect(await screen.findByTestId("being-checked")).toBeOnTheScreen();
  expect(screen.getByText("確認中")).toBeOnTheScreen();
});

it("asks about nobody else's picture", async () => {
  await show(<NoteMedia note={{ ...note, author: { ...note.author!, id: "user-2" } }} />);
  await breakPicture();
  expect(getAsset).not.toHaveBeenCalled();
  expect(screen.queryByTestId("being-checked")).toBeNull();
});

it("leaves a picture alone that is only broken", async () => {
  getAsset.mockResolvedValue({
    asset: create(media.AssetSchema, { id: "asset-1", status: media.AssetStatus.READY }),
  });
  await show(<NoteMedia note={note} />);
  await breakPicture();
  expect(getAsset).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId("being-checked")).toBeNull();
});

it("stands in for the own face, not for someone else's", async () => {
  const user = create(common.UserSummarySchema, {
    id: "user-1",
    handle: "sakura",
    displayName: "さくら",
    avatar: picture,
  });
  const view = await show(<OwnFace user={user} link={false} />);
  await breakPicture();
  expect(await screen.findByTestId("being-checked")).toBeOnTheScreen();
  await view.unmount();
  await show(<OwnFace user={user} link={false} mine={false} />);
  await breakPicture();
  expect(screen.queryByTestId("being-checked")).toBeNull();
});

describe("a picked photo", () => {
  const photo = (change: Partial<PendingPhoto>): PendingPhoto => ({
    key: "a",
    kind: "image",
    uri: "file:///a.jpg",
    upload: { stage: "uploading", progress: 0.42 },
    ...change,
  });
  const strip = (change: Partial<PendingPhoto>, everyone?: "fixed" | "chosen") => (
    <QueryClientProvider client={client}>
      <PhotoStrip photos={[photo(change)]} onRemove={() => {}} everyone={everyone} />
    </QueryClientProvider>
  );
  afterEach(() => jest.useRealTimers());

  it("tells its bytes, its processing, its check and a long one apart", async () => {
    jest.useFakeTimers();
    const view = await render(strip({}));
    expect(screen.getByText("42%")).toBeOnTheScreen();
    await view.rerender(strip({ upload: { stage: "processing", progress: 1 } }));
    expect(screen.getByText("処理中…")).toBeOnTheScreen();
    await view.rerender(strip({ upload: { stage: "checking", progress: 1 } }));
    expect(screen.getByText("確認中")).toBeOnTheScreen();
    await act(async () => jest.advanceTimersByTime(LONG_CHECK_MS));
    expect(screen.getByText("いつもより時間がかかっているよ")).toBeOnTheScreen();
  });

  it("says that one kept from before is withheld by now", async () => {
    await render(strip({ uri: picture.url, image: picture, assetId: "asset-1" }));
    await breakPicture();
    expect(await screen.findByTestId("being-checked")).toBeOnTheScreen();
  });

  it("says that it needs a check for everyone, only while the post is for everyone", async () => {
    const done = { assetId: "asset-1", chosenOnly: true };
    const view = await render(strip(done, "chosen"));
    expect(
      screen.getByText("みんなに見せるには確認が必要だよ。ともだちへはこのまま投稿できるよ"),
    ).toBeOnTheScreen();
    await view.rerender(strip(done, "fixed"));
    expect(screen.getByText("みんなに見せるには確認が必要だよ")).toBeOnTheScreen();
    await view.rerender(strip(done));
    expect(screen.queryByTestId("not-for-everyone")).toBeNull();
    await view.rerender(strip({ assetId: "asset-1", chosenOnly: false }, "chosen"));
    expect(screen.queryByTestId("not-for-everyone")).toBeNull();
  });
});
