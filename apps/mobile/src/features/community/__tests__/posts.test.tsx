import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, community, create } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pickFromLibrary } from "#/features/media/pick";
import { uploadFile } from "#/features/media/upload";
import { currentAccount, isActive } from "#/features/session/account";
import { clearDrafts } from "#/features/session/drafts";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ComposeThreadScreen } from "../compose-screen";
import { ThreadScreen } from "../thread-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useFocusEffect: () => undefined,
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn() }));
jest.mock("#/features/media/upload", () => ({ uploadFile: jest.fn() }));
jest.mock("#/platform/transfer", () => ({
  keepFile: async (_key: string, uri: string) => ({ uri, size: 1 }),
  forgetFiles: jest.fn(),
}));
// The picker, as a button that picks the stamp the moment it is shown.
jest.mock("#/features/stamps/picker", () => ({
  StampPicker: ({ visible, onPick }: { visible: boolean; onPick(stamp: unknown): void }) =>
    visible
      ? require("react").createElement(mockPressable, {
          testID: "stamp-pick",
          onPress: () => onPick(mockStamp),
        })
      : null,
}));
const mockPressable = Pressable;
const mockStamp = create(common.StampRefSchema, {
  id: "st1",
  name: "やったね",
  imageUrl: "/media/st1.png",
});

/**
 * One account's boards: what was written, and whether the person switched
 * to another account while a write was on its way (`switchOnWrite`).
 */
function boardsOf({ switchOnWrite = false } = {}) {
  let switched = false;
  const written: { name: string; request: Record<string, unknown> }[] = [];
  const write = <T,>(name: string, request: Record<string, unknown>, answer: T) => {
    written.push({ name, request });
    if (switchOnWrite) switched = true;
    return Promise.resolve(answer);
  };
  const client = {
    service: () => ({
      getCommunity: async () => ({
        community: create(community.CommunitySchema, {
          id: "c1",
          handle: "neko",
          name: "ねこ部",
          viewer: { status: community.MembershipStatus.MEMBER },
        }),
      }),
      listChannels: async () => ({
        channels: [create(community.ChannelSchema, { id: "ch1", name: "雑談", canPost: true })],
      }),
      getThread: async () => ({
        thread: create(community.ThreadSchema, {
          id: "t1",
          shortId: "abc",
          communityId: "c1",
          title: "はじめまして！",
          viewer: { canReply: true },
        }),
      }),
      listReplies: async () => ({ replies: [], page: { nextCursor: "" } }),
      batchGetEngagement: async () => ({ engagements: [] }),
      createThread: (request: Record<string, unknown>) =>
        write("thread", request, {
          thread: create(community.ThreadSchema, { id: "t2", shortId: "new", communityId: "c1" }),
        }),
      createReply: (request: Record<string, unknown>) =>
        write("reply", request, {
          reply: create(community.ReplySchema, {
            id: "r1",
            threadId: "t1",
            number: 1,
            stamp: request.stampId ? mockStamp : undefined,
          }),
        }),
    }),
  };
  const account = { sessionId: "s1", userId: "u1", api: client as never };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue(account);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return { written, account };
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  clearDrafts();
});

describe("a new thread", () => {
  it("can be a title and a poll alone, sent once two different options are in", async () => {
    const { written } = boardsOf();
    await show(<ComposeThreadScreen handle="neko" />);
    const first = await screen.findByTestId("compose-title");
    await firstChange(() => fireEvent.changeText(first, "お昼なに食べる？"));
    await fireEvent.press(screen.getByTestId("composer-add"));
    await fireEvent.press(screen.getByTestId("sheet-poll"));
    await fireEvent.changeText(screen.getByTestId("poll-input-0"), "カレー");
    await fireEvent.changeText(screen.getByTestId("poll-input-1"), "カレー");
    await fireEvent.press(screen.getByTestId("compose-post"));
    expect(await screen.findByText(/^アンケートを確認してね/)).toBeOnTheScreen();
    expect(screen.getByTestId("compose-post")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("poll-input-1"), "ラーメン");
    await fireEvent(screen.getByTestId("poll-multiple"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("poll-for-86400"));
    await fireEvent.press(screen.getByTestId("compose-post"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({
      title: "お昼なに食べる？",
      body: "",
      poll: { options: ["カレー", "ラーメン"], multipleChoice: true },
    });
    expect((written[0]!.request.poll as community.PollInput).closesAt).toBeDefined();
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/g/neko/t/new"));
  });

  it("carries a stamp and the pictures uploaded as the account that picked them", async () => {
    const { written, account } = boardsOf();
    jest.mocked(pickFromLibrary).mockResolvedValue({
      media: [
        { uri: "file:///cat.jpg", kind: "image", name: "cat.jpg", contentType: "image/jpeg" },
      ],
    } as never);
    jest.mocked(uploadFile).mockResolvedValue({ id: "asset-1" } as never);
    await show(<ComposeThreadScreen handle="neko" />);
    await fireEvent.changeText(await screen.findByTestId("compose-title"), "うちのねこ");
    // The add-media sheet, the library, the editor left as it is.
    await fireEvent.press(screen.getByTestId("composer-add"));
    await fireEvent.press(screen.getByTestId("sheet-photo"));
    await fireEvent.press(screen.getByTestId("sheet-library"));
    await fireEvent.press(await screen.findByTestId("media-editor-skip"));
    await waitFor(() => expect(uploadFile).toHaveBeenCalled());
    expect(jest.mocked(uploadFile).mock.calls[0]?.[0]).toBe(account);
    await fireEvent.press(screen.getByTestId("composer-stamp"));
    await fireEvent.press(screen.getByTestId("stamp-pick"));
    await waitFor(() => expect(screen.getByTestId("compose-post")).not.toBeDisabled());
    await fireEvent.press(screen.getByTestId("compose-post"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({ assetIds: ["asset-1"], stampId: "st1" });
  });

  it("is not opened under the next account when the switch came mid-request", async () => {
    const { written } = boardsOf({ switchOnWrite: true });
    await show(<ComposeThreadScreen handle="neko" />);
    await fireEvent.changeText(await screen.findByTestId("compose-title"), "スタンプだけ");
    await fireEvent.press(screen.getByTestId("composer-stamp"));
    await fireEvent.press(screen.getByTestId("stamp-pick"));
    await fireEvent.press(screen.getByTestId("compose-post"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(router.push).not.toHaveBeenCalled();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe("a reply", () => {
  it("sends a stamp the moment it is picked, and the text stays", async () => {
    const { written } = boardsOf();
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    await fireEvent.changeText(await screen.findByTestId("composer-input"), "あとで書く");
    await fireEvent.press(screen.getByTestId("composer-stamp"));
    await fireEvent.press(screen.getByTestId("stamp-pick"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({ body: "", stampId: "st1", assetIds: [] });
    expect(screen.getByTestId("composer-input").props.value).toBe("あとで書く");
    expect(await screen.findByLabelText("やったね")).toBeOnTheScreen();
  });

  it("is back when the thread is opened again, until it is sent", async () => {
    const { written } = boardsOf();
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    await fireEvent.changeText(await screen.findByTestId("composer-input"), "まだ途中");
    await screen.unmount();
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    expect(await screen.findByTestId("composer-input")).toHaveDisplayValue("まだ途中");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(written).toHaveLength(1));
    await screen.unmount();
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    expect(await screen.findByTestId("composer-input")).toHaveDisplayValue("");
  });

  it("sends the pictures alone", async () => {
    const { written } = boardsOf();
    jest.mocked(pickFromLibrary).mockResolvedValue({
      media: [
        { uri: "file:///cat.jpg", kind: "image", name: "cat.jpg", contentType: "image/jpeg" },
      ],
    } as never);
    jest.mocked(uploadFile).mockResolvedValue({ id: "asset-9" } as never);
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    await fireEvent.press(await screen.findByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-library"));
    await fireEvent.press(await screen.findByTestId("media-editor-skip"));
    await waitFor(() => expect(screen.getByTestId("composer-send")).not.toBeDisabled());
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({ body: "", assetIds: ["asset-9"], stampId: "" });
    await waitFor(() => expect(screen.queryByTestId("photo-strip")).toBeNull());
  });

  it("says nothing of a stamp answered after the account switched", async () => {
    const { written } = boardsOf({ switchOnWrite: true });
    await show(<ThreadScreen handle="neko" threadId="abc" />);
    await fireEvent.press(await screen.findByTestId("composer-stamp"));
    await fireEvent.press(screen.getByTestId("stamp-pick"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(said).not.toHaveBeenCalled();
  });
});
