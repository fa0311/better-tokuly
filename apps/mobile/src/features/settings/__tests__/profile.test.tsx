import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api, authClient, profileClient } from "#/lib/api";
import { keyIn } from "#/testing/keyboard";
import { testQueryClient } from "#/testing/query";
import { ProfileEditScreen } from "../profile-edit-screen";

jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  usePreventRemove: jest.fn(),
}));
jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
  ensureActive: () => {},
  AccountChanged: class AccountChanged extends Error {},
}));
jest.mock("expo-image-picker", () => ({}));
jest.mock("expo-image-manipulator", () => ({}));

const ME = create(identity.MeSchema, {
  user: { id: "u1", handle: "aoi", displayName: "あおい" },
  bio: "",
});

/** Holds the answers of `updateProfile` until it is settled. */
let answered = Promise.resolve();

function account() {
  const updates: unknown[] = [];
  const statuses: unknown[] = [];
  const updateMe = jest.fn();
  const service = {
    updateProfile: async (request: Record<string, unknown>) => {
      updates.push(request);
      await answered;
      return { me: { ...ME, user: { ...ME.user, ...request } } };
    },
    setStatus: async (request: unknown) => {
      statuses.push(request);
      return { status: undefined };
    },
  };
  return { object: { service: () => service, session: { updateMe } }, updates, statuses, updateMe };
}

async function open() {
  const main = account();
  jest.mocked(api).mockReturnValue(main.object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
  jest.mocked(profileClient).mockReturnValue({
    getProfile: async () => ({ profile: { schoolName: "とくり高校" } }),
  } as never);
  jest.mocked(authClient).mockReturnValue({
    checkHandle: async ({ handle }: { handle: string }) =>
      handle === "taken" ? { available: false, reason: "TAKEN" } : { available: true },
  } as never);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me: ME } as never });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ProfileEditScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByDisplayValue("とくり高校");
  return main;
}

describe("profile settings", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("save only what changed, as the account that changed it", async () => {
    const main = await open();
    await fireEvent.changeText(screen.getByTestId("profile-display-name"), "  あおい🌸 ");
    await fireEvent.press(screen.getByTestId("profile-save"));
    await waitFor(() => expect(main.updates).toEqual([{ displayName: "あおい🌸" }]));
    expect(main.updateMe).toHaveBeenCalled();
  });

  it("go from field to field by the keyboard's own key, which saves from the last one what was changed", async () => {
    const main = await open();
    expect(await keyIn("profile-display-name")).toBe("profile-handle");
    expect(await keyIn("profile-handle")).toBe("profile-bio");
    await keyIn("profile-school");
    await act(() => jest.advanceTimersByTimeAsync(400));
    expect(main.updates).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("profile-school"), "とくり中学校");
    await keyIn("profile-school");
    await waitFor(() => expect(main.updates).toEqual([{ schoolName: "とくり中学校" }]));
  });

  it("go from the emoji of the status to its words by the keyboard's own key, which saves them", async () => {
    const main = await open();
    await fireEvent.press(screen.getByTestId("status-edit"));
    expect(await keyIn("status-emoji")).toBe("status-text");
    // With nothing in it there is nothing to save, and nothing is cleared.
    await keyIn("status-text");
    await act(() => jest.advanceTimersByTimeAsync(400));
    expect(main.statuses).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("status-emoji"), "🍎🍊🍇");
    // A sheet lets what was typed stand until the next task.
    await act(() => jest.advanceTimersByTimeAsync(1));
    expect(screen.getByTestId("status-emoji")).toHaveProp("value", "🍊🍇");
    await fireEvent.changeText(screen.getByTestId("status-text"), "ねむい");
    await keyIn("status-text");
    await waitFor(() =>
      expect(main.statuses).toEqual([expect.objectContaining({ emoji: "🍊🍇", text: "ねむい" })]),
    );
  });

  it("ask before a change is lost, and not once it is saved or taken back", async () => {
    await open();
    const holds = () => jest.mocked(usePreventRemove).mock.lastCall?.[0];
    expect(holds()).toBe(false);
    await fireEvent.changeText(screen.getByTestId("profile-bio"), "ねこ");
    expect(holds()).toBe(true);
    await fireEvent.changeText(screen.getByTestId("profile-bio"), "");
    expect(holds()).toBe(false);
    await fireEvent.changeText(screen.getByTestId("profile-display-name"), "あおい🌸");
    expect(holds()).toBe(true);
    await fireEvent.press(screen.getByTestId("profile-save"));
    await waitFor(() => expect(holds()).toBe(false));
  });

  it("keep what is typed while they are being saved, for another save", async () => {
    const main = await open();
    const name = () => screen.getByTestId("profile-display-name");
    await fireEvent.changeText(name(), "あおい🌸 ");
    let answer = () => {};
    answered = new Promise((resolve) => {
      answer = resolve;
    });
    await fireEvent.press(screen.getByTestId("profile-save"));
    await waitFor(() => expect(main.updates).toHaveLength(1));
    await fireEvent.changeText(screen.getByTestId("profile-bio"), "ねこ");
    await act(async () => answer());
    await waitFor(() => expect(main.updateMe).toHaveBeenCalled());
    expect(screen.getByTestId("profile-bio")).toHaveDisplayValue("ねこ");
    // What was not touched since is what the server stored.
    expect(name()).toHaveDisplayValue("あおい🌸");
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(true);
  });

  it("say a handle is taken, and keep it from being saved", async () => {
    const main = await open();
    await fireEvent.changeText(screen.getByTestId("profile-handle"), "Taken!");
    await act(() => jest.advanceTimersByTimeAsync(400));
    expect(await screen.findByText("このハンドルはもう使われているよ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("profile-save"));
    await act(() => jest.advanceTimersByTimeAsync(400));
    expect(screen.getByTestId("profile-save")).toBeDisabled();
    expect(main.updates).toEqual([]);
  });
});
