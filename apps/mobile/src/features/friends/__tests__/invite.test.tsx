import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, identity, social } from "@tokuly/api";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { usePendingLink } from "#/features/session/routing";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { InviteScreen } from "../invite-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Link: ({ href, children }: { href: unknown; children: ReactElement }) => {
    mockLinks.push(href);
    return children;
  },
}));
const mockLinks: unknown[] = [];

const inviter = { id: "aoi", handle: "aoi", displayName: "あおい" };

/**
 * The friends service as the one account signed in. `switchOnSend` makes
 * another account take over while the request is on its way.
 */
function signedIn({
  switchOnSend = false,
  valid = true,
  relationship = identity.Relationship.NONE,
  answer = identity.Relationship.REQUEST_SENT,
} = {}) {
  useSessionStore.setState({ state: { status: "signedIn" } as never });
  let switched = false;
  const sent: unknown[] = [];
  const service = {
    resolveInvite: async ({ code }: { code: string }) => {
      if (!valid || code !== "c0de") throw new ConnectError("invite not found", Code.NotFound);
      return create(social.ResolveInviteResponseSchema, { inviter, relationship });
    },
    sendFriendRequest: async (request: unknown) => {
      sent.push(request);
      if (switchOnSend) switched = true;
      return create(social.SendFriendRequestResponseSchema, { relationship: answer });
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  jest
    .mocked(currentAccount)
    .mockImplementation(
      () => ({ sessionId: "s1", userId: "me", api: { service: () => service } }) as never,
    );
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(code = "c0de") {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <InviteScreen code={code} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLinks.length = 0;
});

describe("an invite link opened in the app", () => {
  it("shows who invited and sends them a request from the invite", async () => {
    const sent = signedIn();
    await show();
    expect(await screen.findByText("あおいさんからの招待だよ！")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("invite-send"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("リクエストを送ったよ！"));
    // The page says so after the toast has gone, and offers no second request.
    expect(await screen.findByText("リクエストを送ったよ！返事を待とう")).toBeTruthy();
    expect(screen.queryByTestId("invite-send")).toBeNull();
    expect(sent).toEqual([
      expect.objectContaining({
        target: { case: "userId", value: "aoi" },
        source: social.FriendSource.INVITE_LINK,
      }),
    ]);
  });

  it("says nothing of a request answered after another account took over", async () => {
    const sent = signedIn({ switchOnSend: true });
    await show();
    await fireEvent.press(await screen.findByTestId("invite-send"));
    await waitFor(() => expect(sent).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(said).not.toHaveBeenCalled();
  });

  it("makes friends at once with someone who had asked first", async () => {
    signedIn({ answer: identity.Relationship.FRIENDS });
    await show();
    await fireEvent.press(await screen.findByTestId("invite-send"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("ともだちになったよ！"));
    expect(await screen.findByTestId("invite-friends")).toBeTruthy();
  });

  it("says what the viewer already is to the inviter instead of asking again", async () => {
    signedIn({ relationship: identity.Relationship.REQUEST_SENT });
    await show();
    expect(await screen.findByTestId("invite-sent")).toBeTruthy();
    expect(screen.queryByTestId("invite-send")).toBeNull();
  });

  it("says that one's own link is for sharing", async () => {
    signedIn({ relationship: identity.Relationship.SELF });
    await show();
    expect(
      await screen.findByText("これはあなたの招待リンクだよ。ともだちにシェアしよう！"),
    ).toBeTruthy();
    expect(screen.queryByTestId("invite-send")).toBeNull();
  });

  it("says signed out who invites, and leads through an account that counts as their intro", async () => {
    signedIn();
    useSessionStore.setState({ state: { status: "signedOut" } as never });
    await show();
    expect(await screen.findByText("あおいさんからの招待だよ！")).toBeTruthy();
    expect(screen.getByText("アカウントをつくってともだちになる")).toBeTruthy();
    expect(screen.getByText("ログインしてともだちになる")).toBeTruthy();
    expect(screen.queryByTestId("invite-send")).toBeNull();
    expect(mockLinks).toContainEqual({ pathname: "/sign-up", params: { invite: "c0de" } });
    expect(mockLinks).toContain("/sign-in");
  });

  it("lets go of a link that leads nowhere, signed out", async () => {
    signedIn({ valid: false });
    useSessionStore.setState({ state: { status: "signedOut" } as never });
    usePendingLink.getState().remember("/invite/c0de");
    await show();
    await fireEvent.press(await screen.findByTestId("invite-home"));
    expect(usePendingLink.getState().link).toBeNull();
  });

  it("says when the link no longer works", async () => {
    signedIn({ valid: false });
    await show();
    expect(await screen.findByText("この招待リンクは使えないみたい")).toBeTruthy();
  });
});
