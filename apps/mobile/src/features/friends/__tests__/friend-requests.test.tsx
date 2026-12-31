import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { FriendsScreen } from "../friends-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: ({ children }: { children: unknown }) => children,
}));

const ask = (handle: string) =>
  create(social.FriendRequestSchema, {
    id: `r-${handle}`,
    from: { id: handle, handle, displayName: handle },
  });

/** Two people who ask, and a server that has no more of who was answered. */
function serve() {
  let waiting = [ask("aoi"), ask("rin")];
  const client = {
    service: () => ({
      listFriends: async () => create(social.ListFriendsResponseSchema),
      listFriendRequests: async ({ direction }: { direction: social.FriendRequestDirection }) => ({
        requests: direction === social.FriendRequestDirection.INCOMING ? waiting : [],
      }),
      listFollowRequests: async () => ({ requests: [], incomingCount: 0 }),
      listRemoteFollowRequests: async () => ({ requests: [], total: 0 }),
      respondFriendRequest: async ({ requestId }: { requestId: string }) => {
        waiting = waiting.filter(({ id }) => id !== requestId);
        return {};
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
}

it("keeps who was answered in their place, and who asks next in theirs", async () => {
  serve();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <FriendsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await fireEvent.press(screen.getByTestId("friends-tab-requests"));
  await fireEvent.press(await screen.findByTestId("decline-aoi"));
  expect(await screen.findByTestId("decided")).toHaveTextContent(/拒否したよ/);
  expect(screen.getAllByTestId(/^person-/).map((row) => row.props.testID as string)).toEqual([
    "person-aoi",
    "person-rin",
  ]);
  expect(screen.queryByTestId("accept-aoi")).toBeNull();
  expect(screen.getByTestId("accept-rin")).toBeOnTheScreen();
});
