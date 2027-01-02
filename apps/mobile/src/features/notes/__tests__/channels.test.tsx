import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, create, notes } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCreate } from "#/features/create/store";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
// The app sets its strings up at start; these screens alone load nothing that does.
import "#/lib/i18n";

import { titleOfHeader } from "#/testing/header";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { ChannelSettingsScreen } from "../channel-settings";
import { ChannelScreen, ChannelsScreen, NewChannelScreen } from "../channels-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  Stack: jest.requireActual("#/testing/header").Stack,
  useFocusEffect: (run: () => void) => jest.requireActual("react").useEffect(run, [run]),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
let mockActive = () => true;
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    userId: "me",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => mockActive(),
}));

const games = create(notes.NoteChannelSchema, {
  id: "ch1",
  name: "放課後ゲーム部",
  description: "ゲームの話をしよう",
  color: "#4d9dff",
  followerCount: 12n,
  noteCount: 3n,
});
const note = create(notes.NoteSchema, { id: "n1", text: "今日なにする？" });

/** One account's channel service; every write is listed. */
function channelsOf(channel = games, posted = [note], people: Record<string, unknown> = {}) {
  const written: { name: string; request: unknown }[] = [];
  const client = {
    service: () => ({
      listChannels: async () => ({ channels: [games] }),
      getChannel: async () => ({ channel }),
      pinChannelNote: async (request: unknown) => void written.push({ name: "pin", request }),
      listChannelModerators: async () => ({ moderators: [] }),
      getProfile: async () => {
        throw new ConnectError("no", Code.NotFound, { "x-tokuly-error": "USER_NOT_FOUND" });
      },
      getChannelTimeline: async () => ({
        entries: posted.map((each) => ({ note: each })),
        pinnedNotes: [],
      }),
      followChannel: async (request: unknown) => {
        written.push({ name: "follow", request });
        return { channel: create(notes.NoteChannelSchema, { ...games, following: true }) };
      },
      createChannel: async (request: unknown) => {
        written.push({ name: "create", request });
        return { channel: create(notes.NoteChannelSchema, { id: "ch9", name: "写真部" }) };
      },
      ...people,
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  mockActive = () => true;
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("note channels", () => {
  it("lists channels and opens one", async () => {
    channelsOf();
    await show(<ChannelsScreen />);
    await fireEvent.press(await screen.findByTestId("channel-ch1"));
    expect(router.push).toHaveBeenCalledWith("/notes/channels/ch1");
    expect(screen.getByText("12人がフォロー · ノート 3")).toBeTruthy();
    expect(screen.queryByText("アーカイブ済み")).toBeNull();
  });

  it("has the follow button on the channel's card, also once it is archived", async () => {
    channelsOf(create(notes.NoteChannelSchema, { ...games, archived: true }));
    await show(<ChannelScreen channelId="ch1" />);
    const card = await screen.findByTestId("channel-card");
    expect(within(card).getByTestId("channel-follow")).toBeOnTheScreen();
  });

  it("has the channel's name for the page's title, whoever looks", async () => {
    channelsOf();
    await show(<ChannelScreen channelId="ch1" />);
    await screen.findByTestId("channel-screen");
    expect(titleOfHeader()).toBe("放課後ゲーム部");
    expect(screen.queryByTestId("channel-settings-open")).toBeNull();
  });

  it("offers to post into a channel nobody has posted in, where it is open to that", async () => {
    channelsOf(games, []);
    await show(<ChannelScreen channelId="ch1" />);
    await fireEvent.press(await screen.findByText("このトピックに投稿"));
    expect(router.push).toHaveBeenCalledWith("/notes/compose?channel=ch1");
  });

  it("offers no post into an empty channel that is closed", async () => {
    channelsOf(create(notes.NoteChannelSchema, { ...games, archived: true }), []);
    await show(<ChannelScreen channelId="ch1" />);
    expect(await screen.findByText("まだノートがないよ")).toBeTruthy();
    expect(screen.queryByTestId("channel-post")).toBeNull();
  });

  it("follows a channel and posts into it", async () => {
    const written = channelsOf();
    await show(<ChannelScreen channelId="ch1" />);
    expect(await screen.findByText("放課後ゲーム部")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("channel-follow"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "follow", request: { channelId: "ch1" } }]),
    );
    // The create button beside the tabs starts a note in the channel on screen.
    expect(useCreate.getState().read?.()).toEqual({ note: { channel: "ch1" } });
  });

  it("makes a channel with a colour, and opens it", async () => {
    const written = channelsOf();
    await show(<NewChannelScreen />);
    await firstChange(() => fireEvent.changeText(screen.getByTestId("channel-name"), "写真部"));
    await fireEvent.press(screen.getByTestId("channel-color-2ec4b6"));
    await fireEvent.press(screen.getByTestId("channel-create"));
    await waitFor(() =>
      expect(written).toEqual([
        {
          name: "create",
          request: { name: "写真部", description: "", color: "#2ec4b6", bannerAssetId: "" },
        },
      ]),
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/notes/channels/ch9"));
  });

  it("opens nothing for an account that took over while the channel was made", async () => {
    const written = channelsOf();
    await show(<NewChannelScreen />);
    await fireEvent.changeText(screen.getByTestId("channel-name"), "写真部");
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("channel-create"));
    await waitFor(() => expect(written).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(router.replace).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });

  it("lets who runs it pin a note, and says that nobody has the name typed as a moderator", async () => {
    const mine = create(notes.NoteChannelSchema, { ...games, isOwner: true });
    const written = channelsOf(mine);
    await show(<ChannelScreen channelId="ch1" />);
    await fireEvent.press(await screen.findByTestId("channel-pin-n1"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "pin", request: { channelId: "ch1", noteId: "n1" } }]),
    );
    await screen.unmount();

    await show(<ChannelSettingsScreen channelId="ch1" />);
    await fireEvent.press(await screen.findByText("モデレーター"));
    await fireEvent.changeText(screen.getByTestId("channel-moderator-handle"), "@nobody");
    await fireEvent.press(screen.getByTestId("channel-moderator-add"));
    expect(await screen.findByText(/見つから/)).toBeOnTheScreen();
  });

  it("keeps the next moderator's name that is typed while one is being added", async () => {
    let answer = () => {};
    channelsOf(create(notes.NoteChannelSchema, { ...games, isOwner: true }), [], {
      getProfile: async () => ({ profile: { user: { id: "u2" } } }),
      addChannelModerator: () => new Promise((resolve) => (answer = () => resolve({}))),
    });
    await show(<ChannelSettingsScreen channelId="ch1" />);
    await fireEvent.press(await screen.findByText("モデレーター"));
    const field = () => screen.getByTestId("channel-moderator-handle");
    await fireEvent.changeText(field(), "mio");
    await fireEvent.press(screen.getByTestId("channel-moderator-add"));
    for (const text of ["", "m", "mi", "mika"]) await fireEvent.changeText(field(), text);
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(field().props.value).toBe("mika");
    await fireEvent.press(screen.getByTestId("channel-moderator-add"));
    await act(async () => answer());
    await waitFor(() => expect(field().props.value).toBe(""));
  });
});
