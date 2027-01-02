// @vitest-environment jsdom
import { toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import { suspendedAccountOf } from "@tokuly/core/decisions";
import { noteServerTime } from "@tokuly/core/server/clock";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SuspendedAccount } from "#/features/decisions/suspended-account";
import { api, authClient } from "#/lib/api";
import { TooYoungScreen } from "../too-young/too-young-screen";

vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { count?: number }) =>
      values?.count === undefined ? key : `${key} ${values.count}`,
    i18n: { language: "ja", t: (key: string) => key, exists: () => true },
  }),
}));
vi.mock("#/components/auth-layout", () => ({
  AuthLayout: ({ children, after }: { children: ReactNode; after?: ReactNode }) => (
    <main>
      {children}
      {after}
    </main>
  ),
}));

const DAY = 86_400_000;
/** How far the server's clock is ahead of this device's. */
let ahead = 0;

/** A server at its own time, whose accounts are erased in 30 days: one under the minimum age, one suspended. */
async function server(input: RequestInfo | URL): Promise<Response> {
  const now = Date.now() + ahead;
  const times = {
    deletionScheduledAt: timestampFromMs(now + 30 * DAY),
    serverTime: timestampFromMs(now),
  };
  const me = { user: { id: "kid", handle: "kid" }, tooYoung: true, minAge: 13, ...times };
  if (String(input).endsWith("/RefreshToken")) {
    const answer = create(identity.AuthResponseSchema, {
      accessToken: "at",
      accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
      sessionId: "s",
      me,
    });
    return new Response(toBinary(identity.AuthResponseSchema, answer) as BodyInit, {
      headers: { "content-type": "application/proto" },
    });
  }
  const detail = create(identity.AccountSuspendedSchema, { appealToken: "sealed", ...times });
  const value = btoa(String.fromCharCode(...toBinary(identity.AccountSuspendedSchema, detail)));
  const details = [{ type: identity.AccountSuspendedSchema.typeName, value }];
  return new Response(JSON.stringify({ code: "permission_denied", details }), {
    status: 403,
    headers: { "content-type": "application/json" },
  });
}

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  ResizeObserver: class {
    observe() {}
    disconnect() {}
  },
  fetch: server,
});
let root: Root;
beforeEach(() => {
  root = createRoot(document.body.appendChild(document.createElement("div")));
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  noteServerTime(1, 1);
});
const show = (page: ReactNode) =>
  act(async () =>
    root.render(<QueryClientProvider client={new QueryClient()}>{page}</QueryClientProvider>),
  );
const said = () => document.querySelector("[data-testid=deletion-scheduled]")?.textContent;

describe.each([
  ["right", 0],
  ["half a second behind", 500],
  ["a day behind", DAY],
  ["a day ahead", -DAY],
])("on a device whose clock is %s", (_, off) => {
  beforeEach(() => {
    ahead = off;
  });

  it("a suspended account has 30 days left", async () => {
    const account = await authClient()
      .signIn({})
      .then(() => undefined, suspendedAccountOf);
    await show(<SuspendedAccount account={account!} onBack={() => {}} />);
    expect(said()).toContain("deletion.scheduledBody 30");
  });

  it("an account under the minimum age has 30 days left", async () => {
    await api().session.refresh();
    const { state } = api().session;
    await show(<TooYoungScreen me={(state as { me: identity.Me }).me} />);
    expect(said()).toContain("data.deletion.scheduledBody 30");
  });
});
