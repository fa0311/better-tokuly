import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { social } from "@tokuly/api";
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
 * One request to the viewer (from aoi) and one the viewer sent (to rin); what
 * was sent. `switchFirst` answers each write only after the person switched
 * to another account.
 */
function serve({ switchFirst = false } = {}) {
  let switched = false;
  const sent: string[] = [];
  let incoming = [{ id: "r1", from: person("aoi", "あおい"), knownFollowerCount: 2 }];
  let outgoing = [{ id: "r2", to: person("rin", "りん") }];
  const client = {
    service: () => ({
      listFollowRequests: async (request: { direction: social.FollowRequestDirection }) => {
        const requests =
          request.direction === social.FollowRequestDirection.INCOMING ? incoming : outgoing;
        return { requests, incomingCount: incoming.length, page: { nextCursor: "" } };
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
    await waitFor(() => expect(screen.queryByTestId("follow-request-aoi")).toBeNull());
    expect(said).toHaveBeenCalledWith("承認したよ！");
    expect(screen.getByText("届いているフォローリクエストはないよ")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("follow-cancel-rin"));
    await waitFor(() => expect(screen.queryByTestId("follow-request-sent-rin")).toBeNull());
    expect(sent).toEqual(["approve r1", "cancel r2"]);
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
