import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, identity } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { DeviceLoginScreen } from "../device-login-screen";
import { RecentSecurityEvents, SecurityLogScreen } from "../security-log";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const refused = (reason: string) =>
  new ConnectError(reason, Code.NotFound, { "x-tokuly-error": reason });

async function open(element: ReactElement, service: Record<string, jest.Mock>) {
  const object = { service: () => service };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "here", userId: "u1", api: object as never });
  await render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {element}
    </QueryClientProvider>,
  );
}

const event = (id: string, type: string) =>
  create(identity.SecurityEventSchema, { id, type, deviceName: "Pixel", ip: "192.0.2.1" });

describe("the security log", () => {
  it("shows the latest events and leads to all of them", async () => {
    const listSecurityEvents = jest.fn(async () => ({ events: [event("1", "SIGN_IN_FAILED")] }));
    await open(<RecentSecurityEvents />, { listSecurityEvents });
    await screen.findByText("Pixel · 192.0.2.1");
    expect(listSecurityEvents).toHaveBeenCalledWith({ page: { limit: 3 } });
    await fireEvent.press(screen.getByTestId("security-log"));
    expect(router.push).toHaveBeenCalledWith("/settings/security-log");
  });

  it("shows the code of a kind this version does not know", async () => {
    await open(<SecurityLogScreen />, {
      listSecurityEvents: jest.fn(async () => ({ events: [event("1", "SOMETHING_NEW")] })),
    });
    await screen.findByText("SOMETHING_NEW");
  });

  it("offers another try when it could not be read", async () => {
    await open(<SecurityLogScreen />, {
      listSecurityEvents: jest.fn(async () =>
        Promise.reject(new ConnectError("no", Code.Internal)),
      ),
    });
    await screen.findByTestId("security-log-failed");
  });
});

describe("approving another device", () => {
  const { PENDING, EXPIRED } = identity.DeviceLoginStatus;
  const asked = (status: identity.DeviceLoginStatus = PENDING) =>
    jest.fn(async () => ({ status, client: { deviceName: "Living room TV" } }));

  it("does nothing by itself when a link brings the code", async () => {
    const approveDeviceLogin = jest.fn(async () => ({}));
    await open(<DeviceLoginScreen linked="ABCD-2345" />, {
      getDeviceLogin: asked(),
      approveDeviceLogin,
    });
    await screen.findByText("Living room TV");
    expect(approveDeviceLogin).not.toHaveBeenCalled();
  });

  it.each([
    ["device-login-approve", true],
    ["device-login-deny", false],
  ])("%s answers for the typed code", async (button, approve) => {
    const approveDeviceLogin = jest.fn(async () => ({}));
    await open(<DeviceLoginScreen linked="" />, { getDeviceLogin: asked(), approveDeviceLogin });
    await fireEvent.changeText(screen.getByTestId("device-login-code"), "abcd-2345");
    await fireEvent.press(screen.getByTestId("device-login-check"));
    await fireEvent.press(await screen.findByTestId(button));
    await waitFor(() =>
      expect(approveDeviceLogin).toHaveBeenCalledWith({ userCode: "ABCD-2345", approve }),
    );
    await screen.findByTestId("device-login-other");
  });

  it("keeps the question when the answer was refused", async () => {
    await open(<DeviceLoginScreen linked="ABCD-2345" />, {
      getDeviceLogin: asked(),
      approveDeviceLogin: jest.fn(async () => Promise.reject(refused("INTERNAL"))),
    });
    await fireEvent.press(await screen.findByTestId("device-login-approve"));
    await waitFor(() => expect(screen.getByTestId("device-login-approve")).toBeEnabled());
    expect(screen.queryByTestId("device-login-other")).toBeNull();
  });

  it("asks for another code when this one is unknown or over", async () => {
    await open(<DeviceLoginScreen linked="ABCD-2345" />, {
      getDeviceLogin: jest.fn(async () => Promise.reject(refused("DEVICE_CODE_INVALID"))),
    });
    await fireEvent.press(await screen.findByTestId("device-login-other"));
    await screen.findByTestId("device-login-code");
  });

  it("cannot approve an expired request", async () => {
    await open(<DeviceLoginScreen linked="ABCD-2345" />, { getDeviceLogin: asked(EXPIRED) });
    await screen.findByTestId("device-login-other");
    expect(screen.queryByTestId("device-login-approve")).toBeNull();
  });

  it("tries the same code again when the server could not be reached", async () => {
    await open(<DeviceLoginScreen linked="ABCD-2345" />, {
      getDeviceLogin: jest.fn(async () => Promise.reject(new ConnectError("x", Code.Unavailable))),
    });
    await screen.findByTestId("device-login-failed");
  });
});
