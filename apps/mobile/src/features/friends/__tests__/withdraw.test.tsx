import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity } from "@tokuly/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FriendButton } from "../relation";

// The account that tapped, and whoever is signed in by the time the answer comes.
const mockCancel = jest.fn(async (_request: Record<string, unknown>) => ({}));
const mockOtherCancel = jest.fn(async () => ({}));
const mockAccount = {
  sessionId: "main",
  userId: "me",
  api: { service: () => ({ cancelFriendRequest: mockCancel }) },
};
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ cancelFriendRequest: mockOtherCancel }) }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => mockAccount,
  isActive: () => true,
}));

const aoi = create(common.UserSummarySchema, { id: "aoi", handle: "aoi", displayName: "あおい" });

async function withdraw() {
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <FriendButton user={aoi} relationship={identity.Relationship.REQUEST_SENT} />
    </QueryClientProvider>,
  );
  expect(screen.getByTestId("friend-button")).toHaveAccessibleName("申請中");
  await act(() => fireEvent.press(screen.getByTestId("friend-button")));
  await answerNextConfirm(true);
}

beforeEach(() => jest.clearAllMocks());

describe("withdrawing a friend request from a profile", () => {
  it("names the person, so the 31st request is found, and goes out as the account that tapped", async () => {
    await withdraw();
    await waitFor(() => expect(said).toHaveBeenCalledWith("取り消したよ"));
    // No list of sent requests is read: the server finds the request by the person.
    expect(mockCancel).toHaveBeenCalledWith({ toUserId: "aoi" });
    expect(mockOtherCancel).not.toHaveBeenCalled();
    expect(screen.getByTestId("friend-button")).toHaveAccessibleName("ともだちになる");
  });

  it("says so when nothing was withdrawn, and keeps the button as it was", async () => {
    mockCancel.mockRejectedValueOnce(
      new ConnectError("friend request not found", Code.NotFound, undefined, [
        {
          type: "google.rpc.ErrorInfo",
          value: new Uint8Array(),
          debug: { reason: "REQUEST_NOT_FOUND" },
        },
      ] as never),
    );
    await withdraw();
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(said).not.toHaveBeenCalledWith("取り消したよ");
    expect(screen.getByTestId("friend-button")).toHaveAccessibleName("申請中");
  });
});
