import type { MessageInitShape } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, identity } from "@tokuly/api";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { toast } from "#/components/toast";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { VerifyEmailGate } from "../verify-email-gate";

jest.mock("#/components/toast", () => ({ toast: Object.assign(jest.fn(), { error: jest.fn() }) }));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

function signIn(me: MessageInitShape<typeof identity.MeSchema>) {
  const account = create(identity.MeSchema, me);
  account.user ??= create(common.UserSummarySchema, { id: "u1" });
  useSessionStore.setState({ state: { status: "signedIn", me: account } as never });
  return account;
}

/** The session of a held account; `confirmed` is what the next refresh finds. */
function session(confirmed: { value: boolean }) {
  const held = { email: "a@example.com", emailVerificationRequired: true };
  let me = signIn(held);
  const refresh = jest.fn(async () => {
    if (confirmed.value) me = signIn({ email: "a@example.com", emailVerified: true });
    return true;
  });
  jest.mocked(api).mockReturnValue({
    session: {
      refresh,
      renew: refresh,
      get state() {
        return { status: "signedIn", me };
      },
    },
  } as never);
  return { refresh };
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
        <VerifyEmailGate>
          <Text>アプリ</Text>
        </VerifyEmailGate>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the verify-email gate", () => {
  it("lets in an account the server does not hold, confirmed or not", async () => {
    signIn({ email: "a@example.com", emailVerified: false });
    await open();
    expect(screen.getByText("アプリ")).toBeTruthy();
    expect(screen.queryByTestId("verify-email-screen")).toBeNull();
  });

  it("shows a held account its address with the mail again and another address, and nothing of the app", async () => {
    session({ value: false });
    await open();
    expect(screen.getByTestId("verify-email-screen")).toBeTruthy();
    expect(screen.getByText("メールアドレスを確認してね")).toBeTruthy();
    expect(screen.getByTestId("account-email").props.children).toBe("a@example.com");
    expect(screen.getByTestId("account-email-resend")).toBeTruthy();
    expect(screen.getByTestId("account-email-change")).toBeTruthy();
    expect(screen.queryByText("アプリ")).toBeNull();
  });

  it("asks the server again on the button, and lets the account in once the link was opened", async () => {
    const confirmed = { value: false };
    const { refresh } = session(confirmed);
    await open();
    await fireEvent.press(screen.getByTestId("verify-email-check"));
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("verify-email-screen")).toBeTruthy();

    confirmed.value = true;
    await fireEvent.press(screen.getByTestId("verify-email-check"));
    await waitFor(() => expect(screen.getByText("アプリ")).toBeTruthy());
    expect(screen.queryByTestId("verify-email-screen")).toBeNull();
  });

  it("says that the server did not answer, never that the address is not confirmed", async () => {
    const { refresh } = session({ value: false });
    refresh.mockRejectedValue(new Error("offline"));
    jest.mocked(toast).mockClear();
    await open();
    await fireEvent.press(screen.getByTestId("verify-email-check"));
    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast).not.toHaveBeenCalled();
  });
});
