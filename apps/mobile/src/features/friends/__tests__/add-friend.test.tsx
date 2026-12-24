import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity, social } from "@tokuly/api";
import { testQueryClient } from "#/testing/query";
import { AddFriendScreen } from "../add-friend-screen";
import { FriendsScreen } from "../friends-screen";

const mockSearch = jest.fn();
const mockSend = jest.fn();
const mockList = jest.fn();
const mockPush = jest.fn();
let mockParams: { q?: string } = {};
jest.mock("expo-router", () => ({
  router: { push: (to: unknown) => mockPush(to) },
  useLocalSearchParams: () => mockParams,
  Link: ({ children }: { children: unknown }) => children,
}));
const mockFriends = {
  sendFriendRequest: (request: unknown) => mockSend(request),
  listFriends: () => mockList(),
  listSuggestions: async () => ({ suggestions: [] }),
  listIncomingRequests: async () => ({ requests: [] }),
  listOutgoingRequests: async () => ({ requests: [] }),
};
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => mockFriends }),
  profileClient: () => ({ searchUsers: (request: unknown) => mockSearch(request) }),
}));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (run: () => unknown) => run(),
}));
jest.mock("../contacts-card", () => ({ ContactsCard: () => null }));
jest.mock("../invite-card", () => ({ InviteCard: () => null }));
jest.mock("../follow-suggestions", () => ({ FollowSuggestions: () => null }));
jest.mock("../follow-requests", () => ({
  FollowRequests: () => null,
  useFollowRequestCount: () => 0,
}));

const show = (view: React.ReactElement) =>
  render(<QueryClientProvider client={testQueryClient()}>{view}</QueryClientProvider>);

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
});

test("someone is found by name and asked from the row", async () => {
  mockSearch.mockResolvedValue(
    create(identity.SearchUsersResponseSchema, {
      results: [
        {
          user: { id: "u-haru", handle: "haru", displayName: "はる" },
          relationship: identity.Relationship.NONE,
        },
      ],
    }),
  );
  mockSend.mockResolvedValue({ relationship: identity.Relationship.REQUEST_SENT });
  await show(<AddFriendScreen />);
  expect(screen.getByTestId("add-friend-scan")).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByTestId("add-friend-search"), " @はる ");
  expect(await screen.findByTestId("found-haru")).toBeOnTheScreen();
  expect(mockSearch).toHaveBeenCalledWith({ query: "はる" });
  await fireEvent.press(screen.getByTestId("friend-button"));
  await waitFor(() =>
    expect(mockSend).toHaveBeenCalledWith({
      target: { case: "userId", value: "u-haru" },
      source: social.FriendSource.HANDLE,
    }),
  );
});

test("a name that finds nobody leads on to the other ways", async () => {
  mockParams = { q: "だれか" };
  mockSearch.mockResolvedValue(create(identity.SearchUsersResponseSchema));
  await show(<AddFriendScreen />);
  await fireEvent.press(await screen.findByTestId("add-friend-other-ways"));
  expect(screen.getByTestId("add-friend-scan")).toBeOnTheScreen();
});

test("without friends there is a way to add one and no filter", async () => {
  mockList.mockResolvedValue(create(social.ListFriendsResponseSchema));
  await show(<FriendsScreen />);
  await fireEvent.press(await screen.findByTestId("fill-findFriends"));
  expect(mockPush).toHaveBeenCalledWith("/add-friend?tab=find");
  expect(screen.queryByTestId("friends-filter")).toBeNull();
});
