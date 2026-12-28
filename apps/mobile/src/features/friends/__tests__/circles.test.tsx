import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GroupsScreen } from "#/features/groups/groups-screen";
import { hrefOf } from "#/features/navigation/destinations";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CircleScreen } from "../circle-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
let mockParams: { kind?: string } = {};
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: () => mockParams,
  // The header's buttons are drawn in place.
  Stack: {
    Screen: ({ options }: { options?: { headerRight?: () => React.ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));

const closeFriends = create(social.CircleSchema, {
  id: "cf",
  kind: social.CircleKind.CLOSE_FRIENDS,
  memberCount: 1,
});
const club = create(social.CircleSchema, {
  id: "c1",
  kind: social.CircleKind.CUSTOM,
  name: "部活",
  emoji: "⚽",
  color: social.CircleColor.SKY,
  memberCount: 1,
});
const aoi = { id: "u1", handle: "aoi", displayName: "あおい" };
const ren = { id: "u2", handle: "ren", displayName: "れん" };

/** The circle service with close friends and one list; what it was sent. */
function serve() {
  const sent: unknown[] = [];
  const write =
    (name: string, answer: object = {}) =>
    async (request: object) => {
      sent.push({ [name]: request });
      return answer;
    };
  const made = create(social.CircleSchema, { id: "c2", name: "クラス", memberCount: 0 });
  const client = {
    service: () => ({
      listBestFriends: async () => ({ friends: [{ user: ren, bestFriendRank: 1 }] }),
      listCircles: async () => ({ circles: [closeFriends, club] }),
      getCircle: async () => ({ circle: club }),
      listCircleMembers: async () => ({
        members: [{ user: aoi, friend: true, follower: false }],
        total: 1,
        page: { nextCursor: "" },
      }),
      listCircleCandidates: async () => ({
        candidates: [
          { user: aoi, friend: true, follower: false, member: true },
          { user: ren, friend: false, follower: true, member: false },
        ],
        page: { nextCursor: "" },
      }),
      createCircle: write("create", { circle: made }),
      updateFriendPrefs: write("star"),
      deleteCircle: write("delete"),
      reorderCircles: write("reorder", { circles: [closeFriends, club] }),
      addCircleMembers: write("add", { circle: { ...club, memberCount: 2 } }),
      removeCircleMembers: write("remove", { circle: { ...club, memberCount: 0 } }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return sent;
}

async function show(ui: React.ReactElement) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {ui}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

describe("the circles", () => {
  it("opens natively from the navigation's /circles and a circle's link", () => {
    expect(hrefOf("/circles")).toBe("/circles");
    expect(hrefOf("/circles/c1")).toBe("/circles/c1");
    // A link to another chip of the page of groups opens on it.
    expect(hrefOf("/circles?kind=bestFriends")).toBe("/circles?kind=bestFriends");
    expect(hrefOf("/notes/lists?kind=circles")).toBe("/notes/lists?kind=circles");
  });

  it("stars a friend from their menu, and says who is starred", async () => {
    const sent = serve();
    mockParams = { kind: "bestFriends" };
    await show(<GroupsScreen own="circles" />);
    await fireEvent.press(await screen.findByTestId("friend-more-ren"));
    await fireEvent.press(screen.getByTestId("sheet-star"));
    await waitFor(() => expect(sent).toEqual([{ star: { userId: "u2", favorite: true } }]));
    expect(said).toHaveBeenCalledWith("れんさんに★をつけたよ！");
    mockParams = {};
  });

  it("lists close friends and the viewer's lists, makes one and opens it", async () => {
    const sent = serve();
    await show(<GroupsScreen own="circles" />);
    expect(await screen.findByText("親しいともだち")).toBeTruthy();
    expect(screen.getByText("部活")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("circle-open-c1"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/circles/[id]", params: { id: "c1" } });

    await fireEvent.press(screen.getByTestId("circles-create"));
    // No name yet: nothing is made, and the field says so.
    await fireEvent.press(await screen.findByTestId("circle-editor-save"));
    expect(await screen.findByRole("alert")).toBeOnTheScreen();
    expect(sent).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("circle-editor-name"), " クラス ");
    await fireEvent.press(screen.getByTestId("circle-color-mint"));
    await fireEvent.press(screen.getByTestId("circle-editor-save"));
    await waitFor(() =>
      expect(sent).toEqual([
        { create: { name: "クラス", emoji: "", color: social.CircleColor.MINT } },
      ]),
    );
    expect(said).toHaveBeenCalledWith("シェア先をつくったよ！");
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/circles/[id]",
      params: { id: "c2" },
    });
  });

  it("has the other groups of people behind chips, 親友 with nothing to make", async () => {
    serve();
    await show(<GroupsScreen own="circles" />);
    await fireEvent.press(await screen.findByTestId("group-kind-bestFriends"));
    expect(router.setParams).toHaveBeenCalledWith({ kind: "bestFriends" });
    await screen.unmount();

    mockParams = { kind: "bestFriends" };
    await show(<GroupsScreen own="circles" />);
    expect(await screen.findByText("れん")).toBeOnTheScreen();
    expect(screen.queryByTestId("circles-create")).toBeNull();
    mockParams = {};
  });

  it("deletes a list once the person said yes", async () => {
    const sent = serve();
    await show(<GroupsScreen own="circles" />);
    await fireEvent.press(await screen.findByTestId("circle-delete-c1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual([{ delete: { circleId: "c1" } }]));
    expect(said).toHaveBeenCalledWith("「部活」を削除したよ");
  });

  it("shows a list's members, removes one and adds a follower", async () => {
    const sent = serve();
    await show(<CircleScreen circleId="c1" />);
    expect(await screen.findByTestId("circle-member-aoi")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("circle-remove-aoi"));
    await waitFor(() => expect(sent).toEqual([{ remove: { circleId: "c1", userIds: ["u1"] } }]));
    expect(said).toHaveBeenCalledWith("シェア先から外したよ");

    await fireEvent.press(screen.getByTestId("circle-add"));
    // Already in: shown, and not to be picked.
    expect(await screen.findByTestId("circle-candidate-aoi")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("circle-candidate-ren"));
    await fireEvent.press(screen.getByTestId("circle-candidate-confirm"));
    await waitFor(() => expect(sent).toContainEqual({ add: { circleId: "c1", userIds: ["u2"] } }));
  });
});
