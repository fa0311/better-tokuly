import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity } from "@tokuly/api";
import { router } from "expo-router";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FriendButton } from "../relation";

const mockAsk = jest.fn();
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ sendFriendRequest: mockAsk }) }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: "main", userId: "me", api: {} }),
  isActive: () => true,
}));

const aoi = create(common.UserSummarySchema, { id: "aoi", handle: "aoi", displayName: "あおい" });
const show = (relationship: identity.Relationship, mayAsk?: boolean) =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <FriendButton user={aoi} relationship={relationship} mayAsk={mayAsk} />
    </QueryClientProvider>,
  );

beforeEach(() => jest.clearAllMocks());

test("a request known to be refused is not offered: the ways that work are", async () => {
  await show(identity.Relationship.NONE, false);
  expect(screen.queryByTestId("friend-button")).toBeNull();
  await act(() => fireEvent.press(screen.getByTestId("friend-other-ways")));
  await answerNextConfirm(true);
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/add-friend"));
  expect(mockAsk).not.toHaveBeenCalled();
});

test("a refusal that was not known before leads to the same place", async () => {
  mockAsk.mockRejectedValueOnce(
    new ConnectError("no", Code.PermissionDenied, {
      "x-tokuly-error": "FRIEND_REQUESTS_RESTRICTED",
    }),
  );
  await show(identity.Relationship.NONE);
  await act(() => fireEvent.press(screen.getByTestId("friend-button")));
  await answerNextConfirm(true);
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/add-friend"));
  expect(said).not.toHaveBeenCalled();
});

test("their own request can be accepted all the same", async () => {
  await show(identity.Relationship.REQUEST_RECEIVED, false);
  expect(screen.getByTestId("friend-button")).toHaveAccessibleName("承認する");
});
