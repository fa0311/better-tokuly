import type { MessageInitShape } from "@bufbuild/protobuf";
import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, identity } from "@tokuly/api";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { chooseBirthday } from "#/testing/birthday";
import { keyIn } from "#/testing/keyboard";
import { testQueryClient } from "#/testing/query";
import { BirthdateGate } from "../birthdate-gate";
import { TooYoungGate } from "../too-young-gate";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

function signIn(me: MessageInitShape<typeof identity.MeSchema>) {
  const account = create(identity.MeSchema, me);
  account.user ??= create(common.UserSummarySchema, { id: "u1" });
  useSessionStore.setState({ state: { status: "signedIn", me: account } as never });
}

/** The API of an account without a birthdate; what it was asked. */
function account() {
  const calls: string[] = [];
  const updateMe = jest.fn((me: identity.Me) => signIn(me));
  const refresh = jest.fn(async () => {
    calls.push("refresh");
    return true;
  });
  const service = {
    setBirthdate: async ({ birthdate }: { birthdate: string }) => {
      calls.push(`birthdate ${birthdate}`);
      return {
        me: create(identity.MeSchema, {
          user: { id: "u1" },
          birthdate,
          minor: true,
          tooYoung: true,
          minAge: 16,
        }),
      };
    },
    requestAccountDeletion: async ({ currentPassword }: { currentPassword: string }) => {
      calls.push(`delete ${currentPassword}`);
      return {
        deletionScheduledAt: timestampFromDate(new Date(Date.now() + 30 * 24 * 3600 * 1000)),
      };
    },
    cancelAccountDeletion: async () => ({}),
  };
  jest
    .mocked(api)
    .mockReturnValue({ service: () => service, session: { updateMe, refresh } } as never);
  return { calls };
}

async function open() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <TooYoungGate>
          <BirthdateGate>
            <Text>アプリ</Text>
          </BirthdateGate>
        </TooYoungGate>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the too-young gate", () => {
  it("lets everyone else in", async () => {
    signIn({ birthdate: "2010-01-01", minor: true });
    await open();
    expect(screen.getByText("アプリ")).toBeTruthy();
    expect(screen.queryByTestId("too-young-screen")).toBeNull();
  });

  it("shows an answer under the minimum age why, with a fresh token, and nothing of the app", async () => {
    const { calls } = account();
    signIn({ birthdate: "" });
    await open();
    await chooseBirthday("birthdate-input", "2016-05-05");
    await fireEvent.press(screen.getByTestId("birthdate-submit"));
    await waitFor(() => expect(screen.getByTestId("too-young-screen")).toBeTruthy());
    expect(screen.getByText("ごめんね、Tokulyは16歳からなんだ")).toBeTruthy();
    expect(screen.queryByText("アプリ")).toBeNull();
    await waitFor(() => expect(calls).toEqual(["birthdate 2016-05-05", "refresh"]));
  });

  it("lets the account in on its birthday, without a reload", async () => {
    const refresh = jest.fn(async () => {
      signIn({ birthdate: "2013-11-28" });
      return true;
    });
    jest.mocked(api).mockReturnValue({ service: () => ({}), session: { refresh } } as never);
    // The birthday came while the app stood open (or the phone slept).
    signIn({
      birthdate: "2013-11-28",
      tooYoung: true,
      tooYoungUntil: timestampFromDate(new Date(Date.now() - 1000)),
    });
    await open();
    await waitFor(() => expect(screen.getByText("アプリ")).toBeTruthy());
    expect(screen.queryByTestId("too-young-screen")).toBeNull();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("deletes the account by the keyboard's own key, and keeps the room of the date when it is taken back", async () => {
    const { calls } = account();
    signIn({ birthdate: "2016-05-05", tooYoung: true, hasPassword: true });
    await open();
    await fireEvent.press(screen.getByTestId("too-young-delete"));
    await fireEvent.changeText(screen.getByTestId("too-young-password"), "secret pass");
    await keyIn("too-young-password");
    await screen.findByTestId("deletion-scheduled");
    expect(calls).toEqual(["delete secret pass"]);

    await fireEvent(screen.getByTestId("too-young-deletion"), "layout", {
      nativeEvent: { layout: { height: 264 } },
    });
    await fireEvent.press(screen.getByTestId("deletion-cancel"));
    await screen.findByTestId("too-young-delete");
    expect(screen.getByTestId("too-young-deletion")).toHaveStyle({ minHeight: 264 });
  });

  it("deletes the account with the password", async () => {
    const { calls } = account();
    signIn({ birthdate: "2016-05-05", tooYoung: true, hasPassword: true });
    await open();
    await fireEvent.press(screen.getByTestId("too-young-delete"));
    await fireEvent.changeText(screen.getByTestId("too-young-password"), "secret pass");
    await fireEvent.press(screen.getByTestId("too-young-confirm"));
    await waitFor(() => expect(screen.getByTestId("deletion-scheduled")).toBeTruthy());
    expect(calls).toEqual(["delete secret pass"]);
  });
});
