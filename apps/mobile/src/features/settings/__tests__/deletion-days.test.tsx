import { toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { suspendedAccountOf } from "@tokuly/core/decisions";
import { noteServerTime } from "@tokuly/core/server/clock";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SuspendedAccount } from "#/features/decisions/suspended-account";
import { useSessionStore } from "#/features/session/store";
import { api, authClient, resetApi } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { TooYoungGate } from "../too-young-gate";

jest.mock("#/generated/seams/lifecycle", () => ({ __esModule: true, default: [] }));

const DAY = 86_400_000;
/** How far the server's clock is ahead of this device's. */
let mockAhead = 0;

/** A server at its own time, whose accounts are erased in 30 days: one under the minimum age, one suspended. */
async function mockServer(input: string): Promise<Response> {
  const now = Date.now() + mockAhead;
  const times = {
    deletionScheduledAt: timestampFromMs(now + 30 * DAY),
    serverTime: timestampFromMs(now),
  };
  if (input.endsWith("/GetMe")) {
    const me = { user: { id: "kid", handle: "kid" }, tooYoung: true, minAge: 13, ...times };
    const answer = create(identity.GetMeResponseSchema, { me });
    return new Response(toBinary(identity.GetMeResponseSchema, answer) as BodyInit, {
      headers: { "content-type": "application/proto" },
    });
  }
  const detail = create(identity.AccountSuspendedSchema, { appealToken: "sealed", ...times });
  const value = Buffer.from(toBinary(identity.AccountSuspendedSchema, detail)).toString("base64");
  const details = [{ type: identity.AccountSuspendedSchema.typeName, value }];
  return new Response(JSON.stringify({ code: "permission_denied", details }), {
    status: 403,
    headers: { "content-type": "application/json" },
  });
}
jest.mock("expo/fetch", () => ({ fetch: (input: string) => mockServer(input) }));

const show = (page: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{page}</QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => resetApi());
afterEach(() => {
  noteServerTime(1, 1);
  useSessionStore.setState({ state: { status: "unknown" } });
});

describe.each([
  ["right", 0],
  ["half a second behind", 500],
  ["a day behind", DAY],
  ["a day ahead", -DAY],
])("on a device whose clock is %s", (_, ahead) => {
  beforeEach(() => {
    mockAhead = ahead;
  });

  it("a suspended account has 30 days left", async () => {
    const account = await authClient()
      .signIn({})
      .then(() => undefined, suspendedAccountOf);
    await show(<SuspendedAccount account={account!} onBack={() => {}} />);
    expect(await screen.findByText(/あと30日/)).toBeOnTheScreen();
  });

  it("an account under the minimum age has 30 days left", async () => {
    await api().session.adopt(
      create(identity.AuthResponseSchema, {
        accessToken: "at",
        refreshToken: "rt",
        accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
        sessionId: "s",
        me: { user: { id: "kid" } },
      }),
    );
    const { me } = await api().service(identity.AccountService).getMe({});
    useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: me! } });
    await show(<TooYoungGate>{null}</TooYoungGate>);
    expect(await screen.findByText(/あと30日/)).toBeOnTheScreen();
  });
});
