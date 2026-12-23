import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import { router } from "expo-router";
import { startCall } from "#/features/chat/calls/session";
import { messageFriend } from "#/features/friends/relation";
import { testQueryClient } from "#/testing/query";
import { FriendCard } from "../friend-card";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useGhostSettings: () => ({ data: undefined }),
}));
jest.mock("#/features/friends/relation", () => ({ messageFriend: jest.fn() }));
jest.mock("#/features/chat/calls/session", () => ({ startCall: jest.fn() }));
jest.mock("#/features/chat/open-direct", () => ({
  useOpenDirect: (go: (id: string) => void) => ({
    open: (userId: string) => go(`direct-${userId}`),
    opening: false,
  }),
}));

const AOI = create(social.FriendSchema, {
  user: { id: "u1", handle: "aoi", displayName: "あおい" },
});

const renderCard = () =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <FriendCard friend={AOI} location={undefined} now={Date.UTC(2026, 11, 24)} />
    </QueryClientProvider>,
  );
const press = (id: string) => fireEvent.press(screen.getByTestId(`action-${id}`));

beforeEach(() => jest.clearAllMocks());

describe("FriendCard", () => {
  it("offers the friend's actions the app has, in the model's order", async () => {
    await renderCard();
    expect(
      screen.getAllByTestId(/^action-(?!tiles)/).map((tile) => tile.props.accessibilityLabel),
    ).toEqual(["メッセージ", "音声通話", "予定をつくる", "プロフィール", "シェアする", "通報する"]);
  });

  it("messages and calls them", async () => {
    await renderCard();
    await press("message");
    expect(messageFriend).toHaveBeenCalledWith("u1");
    await press("call");
    expect(startCall).toHaveBeenCalledWith(expect.anything(), "direct-u1", false);
  });

  it("opens a plan with them invited, and their profile", async () => {
    await renderCard();
    await press("plan");
    expect(router.push).toHaveBeenLastCalledWith("/plans/new?invite=u1&handle=aoi");
    await press("profile");
    expect(router.push).toHaveBeenLastCalledWith(expect.stringMatching(/^\/u\/aoi/));
  });

  it("opens the ways to share, and what to report", async () => {
    await renderCard();
    await press("share");
    expect(screen.getByText("チャットで送る")).toBeOnTheScreen();
    await press("report");
    expect(screen.getByText("スパム・宣伝")).toBeOnTheScreen();
  });
});
