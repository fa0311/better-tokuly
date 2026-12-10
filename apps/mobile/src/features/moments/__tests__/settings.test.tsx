import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { moments } from "@tokuly/api";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MomentSettingsScreen } from "../settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

function signIn(sessionId: string) {
  useSessionStore.setState({ state: { status: "signedIn", sessionId, me: {} } } as never);
}

function service(onUpdate = () => {}) {
  const calls: unknown[] = [];
  let settings = {
    prompts: true,
    shareLocation: false,
    audience: moments.MomentAudience.FRIENDS,
  };
  const object = {
    service: () => ({
      getMomentSettings: async () => ({ settings }),
      updateMomentSettings: async (change: Partial<typeof settings>) => {
        calls.push(change);
        onUpdate();
        settings = { ...settings, ...change };
        return { settings };
      },
    }),
  };
  jest.mocked(api).mockReturnValue(object as never);
  signIn("session-a");
  return calls;
}

const show = () =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <MomentSettingsScreen />
    </QueryClientProvider>,
  );

describe("moment settings", () => {
  it("saves a switch the moment it moves and shows what the server kept", async () => {
    const calls = service();
    await show();

    const prompts = await screen.findByTestId("moment-settings-prompts");
    expect(prompts.props.value).toBe(true);
    fireEvent(prompts, "valueChange", false);

    await waitFor(() => expect(calls).toEqual([{ prompts: false }]));
    await waitFor(() =>
      expect(screen.getByTestId("moment-settings-prompts").props.value).toBe(false),
    );
    expect(said).toHaveBeenCalledWith("保存したよ");
  });

  it("drops the answer when another account took over during the save", async () => {
    const calls = service(() => signIn("session-b"));
    await show();

    fireEvent(await screen.findByTestId("moment-settings-location"), "valueChange", true);

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(screen.getByTestId("moment-settings-location").props.value).toBe(false);
    expect(said).not.toHaveBeenCalled();
  });

  it("says so and offers another try when the settings cannot be read", async () => {
    let fail = true;
    jest.mocked(api).mockReturnValue({
      service: () => ({
        getMomentSettings: async () => {
          if (fail) throw new Error("offline");
          return { settings: { prompts: true, shareLocation: true, audience: 1 } };
        },
      }),
    } as never);
    signIn("session-a");
    await render(
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MomentSettingsScreen />
      </QueryClientProvider>,
    );

    const retry = await screen.findByText("もう一度");
    fail = false;
    fireEvent.press(retry);
    expect(await screen.findByTestId("moment-settings-prompts")).toBeOnTheScreen();
  });
});
