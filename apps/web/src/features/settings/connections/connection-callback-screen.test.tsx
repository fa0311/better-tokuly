// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Code, ConnectError } from "@tokuly/api";
import type { ReactNode } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConnectionCallbackScreen } from "./connection-callback-screen";

const HERE = "/settings/connections/callback/spotify?code=c&state=s";
const api = vi.hoisted(() => ({
  finishConnection: vi.fn(),
  listDeviceAccounts: vi.fn(),
  switchTo: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("#/lib/api", () => ({ accountClient: () => api, authClient: () => api }));
vi.mock("#/lib/errors", () => ({ errorMessage: () => "failed" }));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { handle?: string }) => `${key}:${values?.handle ?? ""}`,
    i18n: { getFixedT: () => (key: string) => key },
  }),
}));
vi.mock("#/stores/session", () => ({ useMe: () => ({ user: { id: "other" } }) }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<object>()),

  Link: ({ to, search, children }: { to: string; search?: object; children: ReactNode }) => (
    <a href={to} data-search={JSON.stringify(search)}>
      {children}
    </a>
  ),
  useNavigate: () => api.navigate,
  useLocation: () => HERE,
}));
vi.mock("../accounts/use-switch-account", () => ({
  useSwitchAccount: (to: string) => ({
    switchTo: (account: { sessionId: string }) => api.switchTo(account.sessionId, to),
    isSwitching: () => false,
    question: null,
  }),
}));
vi.mock("../shell/settings-page", () => ({
  SettingsPage: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("./connections-section", () => ({ PROVIDERS: ["spotify"] }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  vi.clearAllMocks();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** Shows the screen, and waits until `there` is on it: two answers of the server one after the other. */
const show = async (there: string) => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ConnectionCallbackScreen provider="spotify" code="c" state="s" error={undefined} />
      </QueryClientProvider>,
    ),
  );
  await act(() => vi.waitFor(() => expect(host.textContent).toContain(there)));
};
const refuse = (reason: string) =>
  api.finishConnection.mockRejectedValue(
    new ConnectError("", Code.PermissionDenied, { "x-tokuly-error": reason }),
  );
const main = { sessionId: "s-main", user: { id: "main", handle: "main" } };
const inUse = { sessionId: "here", active: true, user: { id: "other", handle: "other" } };

it("offers to switch to the account the server says began it, and comes back here", async () => {
  refuse("CONNECTION_OF_ANOTHER_ACCOUNT");
  api.listDeviceAccounts.mockResolvedValue({
    accounts: [inUse, { ...main, beganConnection: true }],
  });
  await show("othersBody:main");
  expect(api.listDeviceAccounts).toHaveBeenCalledWith({ connectionState: "s" });
  await act(async () => host.querySelector("button")?.click());
  expect(api.switchTo).toHaveBeenCalledWith("s-main", HERE);
});

it("names nobody when that account is not on this browser, and leads to its sign-in", async () => {
  refuse("CONNECTION_OF_ANOTHER_ACCOUNT");
  api.listDeviceAccounts.mockResolvedValue({ accounts: [inUse, main] });
  await show("othersAwayBody");
  expect(host.textContent).not.toContain("main");
  const link = host.querySelector("a");
  expect(link?.getAttribute("href")).toBe("/login");
  expect(link?.dataset.search).toBe(JSON.stringify({ add: true, redirect: HERE }));
});

it("asks nobody about any other refusal", async () => {
  refuse("CONNECTION_EXPIRED");
  await show("callback.failed");
  expect(api.listDeviceAccounts).not.toHaveBeenCalled();
});
