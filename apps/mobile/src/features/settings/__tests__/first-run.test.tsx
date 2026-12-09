import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import * as SecureStore from "expo-secure-store";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { FirstRunGate, startFirstRun } from "../first-run";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
// The steps' cards have tests of their own: here they only have to be there.
jest.mock("../profile-edit-screen", () => ({ ProfileImages: () => null }));
jest.mock("#/features/map/sharing-card", () => ({
  SharingCard: () => {
    const { Text } = require("react-native");
    return <Text>sharing-card</Text>;
  },
}));
jest.mock("#/features/notifications/push-card", () => ({
  PushCard: () => {
    const { Text } = require("react-native");
    return <Text>push-card</Text>;
  },
}));
jest.mock("#/features/friends/follow-suggestions", () => ({ FollowSuggestions: () => null }));
jest.mock("#/features/friends/contacts-card", () => ({ ContactsCard: () => null }));
jest.mock("#/features/friends/invite-card", () => ({
  InviteCard: () => {
    const { Text } = require("react-native");
    return <Text>invite-card</Text>;
  },
}));

const KEY = "tokuly.firstRun.u1";

function signIn(displayName = "はじめての人") {
  const me = create(identity.MeSchema, { user: { id: "u1", displayName } });
  useSessionStore.setState({ state: { status: "signedIn", me } as never });
}

function account() {
  const names: string[] = [];
  const service = {
    updateProfile: async ({ displayName }: { displayName: string }) => {
      names.push(displayName);
      return { me: create(identity.MeSchema, { user: { id: "u1", displayName } }) };
    },
  };
  jest.mocked(api).mockReturnValue({
    service: () => service,
    session: { updateMe: (me: identity.Me) => signIn(me.user?.displayName) },
  } as never);
  return { names };
}

async function open() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <FirstRunGate>
        <Text>アプリ</Text>
      </FirstRunGate>
    </SafeAreaProvider>,
  );
}

describe("the first run", () => {
  it("is not shown to an account that has none", async () => {
    signIn();
    await open();
    expect(await screen.findByText("アプリ")).toBeOnTheScreen();
  });

  it("walks the steps after sign-up, saves a changed name, and is gone at the end", async () => {
    const { names } = account();
    signIn();
    await act(async () => startFirstRun("u1"));
    await open();
    expect(screen.getByTestId("first-run-profile")).toBeOnTheScreen();
    expect(screen.queryByText("アプリ")).toBeNull();

    await fireEvent.changeText(screen.getByTestId("first-run-name"), "はじめてのひと");
    await fireEvent.press(screen.getByTestId("first-run-next"));
    expect(await screen.findByText("sharing-card")).toBeOnTheScreen();
    expect(names).toEqual(["はじめてのひと"]);
    expect(SecureStore.setItemAsync).toHaveBeenLastCalledWith(
      KEY,
      JSON.stringify({ step: "location" }),
      expect.anything(),
    );

    await fireEvent.press(screen.getByTestId("first-run-skip"));
    expect(await screen.findByText("push-card")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("first-run-skip"));
    expect(await screen.findByText("invite-card")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("first-run-next"));
    expect(await screen.findByText("アプリ")).toBeOnTheScreen();
    await waitFor(() =>
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(KEY, expect.anything()),
    );
  });

  it("goes on from the step it stood at, and can be put off whole", async () => {
    signIn();
    jest
      .mocked(SecureStore.getItemAsync)
      .mockImplementation(async (key) =>
        key === KEY ? JSON.stringify({ step: "notifications" }) : null,
      );
    // Another account was in the store before: this one's run is read from the device.
    await act(async () => startFirstRun("u0"));
    await open();
    expect(await screen.findByTestId("first-run-notifications")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("first-run-skip-all"));
    expect(await screen.findByText("アプリ")).toBeOnTheScreen();
  });
});
