import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, federation, social } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FollowRequestsScreen } from "../follow-requests";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const person = (handle: string, name: string) => ({ id: handle, handle, displayName: name });

/**
 * One request to the viewer (from aoi) and one the viewer sent (to rin), and `elsewhere` one from
 * another server; what was sent. `switchFirst` answers each write only after the person switched
 * to another account.
 */
function serve({ switchFirst = false, elsewhere = false } = {}) {
  let switched = false;
  const sent: string[] = [];
  let incoming = [{ id: "r1", from: person("aoi", "あおい"), knownFollowerCount: 2 }];
  let outgoing = [{ id: "r2", to: person("rin", "りん") }];
  let remote = elsewhere
    ? [
        create(federation.RemoteFollowRequestSchema, {
          id: "r3",
          account: {
            id: "a1",
            address: "@mei@social.example",
            actorUrl: "https://social.example/users/mei",
            displayName: "めい",
          },
        }),
      ]
    : [];
  const client = {
    service: () => ({
      listFollowRequests: async (request: { direction: social.FollowRequestDirection }) => {
        const requests =
          request.direction === social.FollowRequestDirection.INCOMING ? incoming : outgoing;
        return { requests, incomingCount: incoming.length, page: { nextCursor: "" } };
      },
      listRemoteFollowRequests: async () => ({
        requests: remote,
        total: remote.length,
        page: { nextCursor: "" },
      }),
      respondRemoteFollowRequest: async (request: { requestId: string; approve: boolean }) => {
        sent.push(`${request.approve ? "approve" : "decline"} ${request.requestId}`);
        remote = remote.filter((row) => row.id !== request.requestId);
        return {};
      },
      respondFollowRequest: async (request: { requestId: string; approve: boolean }) => {
        sent.push(`${request.approve ? "approve" : "decline"} ${request.requestId}`);
        if (switchFirst) switched = true;
        else incoming = incoming.filter((row) => row.id !== request.requestId);
        return {};
      },
      cancelFollowRequest: async (request: { requestId: string }) => {
        sent.push(`cancel ${request.requestId}`);
        if (switchFirst) switched = true;
        else outgoing = outgoing.filter((row) => row.id !== request.requestId);
        return {};
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <FollowRequestsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("follow requests", () => {
  afterEach(() => jest.clearAllMocks());

  it("approves a request to the viewer and takes back one they sent", async () => {
    const sent = serve();
    await show();
    expect(await screen.findByTestId("follow-request-aoi")).toHaveTextContent(
      /あなたのフォロー中の2人がフォローしてるよ/,
    );
    await fireEvent.press(screen.getByTestId("follow-approve-aoi"));
    expect(await screen.findByTestId("decided")).toHaveTextContent(/承認したよ！/);
    expect(screen.getByTestId("follow-request-aoi")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledWith("承認したよ！");

    await fireEvent.press(screen.getByTestId("follow-cancel-rin"));
    expect(await screen.findByText("リクエストを取り消したよ")).toBeOnTheScreen();
    expect(screen.getByTestId("follow-request-sent-rin")).toBeOnTheScreen();
    expect(sent).toEqual(["approve r1", "cancel r2"]);
  });

  it("shows who asks from another server, says that declining is told there, and answers", async () => {
    const sent = serve({ elsewhere: true });
    await show();
    const row = await screen.findByTestId("remote-follow-request-mei@social.example");
    expect(row).toHaveTextContent(/めい/);
    expect(row).toHaveTextContent(/@mei@social\.example/);
    expect(screen.getByText(/相手のサーバーに伝わるよ/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("follow-decline-aoi"));
    expect(await screen.findByTestId("decided")).toHaveTextContent(/削除したよ/);
    // The empty line is for a list with nobody in it.
    expect(screen.queryByText("届いているフォローリクエストはないよ")).toBeNull();

    await fireEvent.press(screen.getByTestId("remote-follow-approve-mei@social.example"));
    expect(await screen.findByText("承認したよ！")).toBeOnTheScreen();
    expect(screen.getByTestId("remote-follow-request-mei@social.example")).toBeOnTheScreen();
    expect(sent).toEqual(["decline r1", "approve r3"]);
  });

  it("leaves the lists alone when the account changed while the answer was on its way", async () => {
    const sent = serve({ switchFirst: true });
    await show();
    await fireEvent.press(await screen.findByTestId("follow-decline-aoi"));
    await waitFor(() => expect(sent).toEqual(["decline r1"]));
    expect(screen.getByTestId("follow-request-aoi")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });
});
