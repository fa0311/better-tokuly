import { QueryClientProvider } from "@tanstack/react-query";
import { act, render } from "@testing-library/react-native";
import { currentAccount } from "#/features/session/account";
import i18n from "#/lib/i18n";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";
import { testQueryClient } from "#/testing/query";
import { toldLanguageKey } from "../account/save-region";
import SettingsBackground from "../background";

jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));

const updateProfile = jest.fn();
const signedInAs = (userId: string) =>
  jest.mocked(currentAccount).mockReturnValue({
    sessionId: `s-${userId}`,
    userId,
    api: { service: () => ({ updateProfile }), session: { updateMe: jest.fn() } },
  } as never);

/** The app starts, in the language it has then. */
async function start() {
  const view = await render(
    <QueryClientProvider client={testQueryClient()}>
      <SettingsBackground />
    </QueryClientProvider>,
  );
  await act(async () => {});
  await view.unmount();
}

const KEY = toldLanguageKey("main");
beforeEach(async () => {
  updateProfile.mockReset().mockResolvedValue({ me: {} });
  signedInAs("main");
  await writeSecure(KEY, null);
  await writeSecure(toldLanguageKey("alt"), null);
});
afterEach(() => act(async () => void (await i18n.changeLanguage("ja"))));

describe("the account's language at a start", () => {
  it("is told a language that changed while the app was closed, once", async () => {
    await start();
    expect(updateProfile).not.toHaveBeenCalled();
    await i18n.changeLanguage("en");
    await start();
    await start();
    expect(updateProfile.mock.calls).toEqual([[{ locale: "en" }]]);
    expect(readSecureNow(KEY)).toBe("en");
  });

  it("stays as it is where this app's has not changed, whatever it is elsewhere", async () => {
    await writeSecure(KEY, "en");
    await i18n.changeLanguage("en");
    await start();
    // Another account of this phone, seen here for the first time.
    signedInAs("alt");
    await start();
    expect(updateProfile).not.toHaveBeenCalled();
    expect(readSecureNow(toldLanguageKey("alt"))).toBe("en");
  });

  it("is told at the next start when the server was not reached", async () => {
    await writeSecure(KEY, "en");
    updateProfile.mockRejectedValueOnce(new Error("offline"));
    await start();
    await start();
    expect(updateProfile.mock.calls).toEqual([[{ locale: "ja" }], [{ locale: "ja" }]]);
    expect(readSecureNow(KEY)).toBe("ja");
  });

  it("is told again when the app was closed before the answer, even in the language before", async () => {
    await writeSecure(KEY, "en");
    updateProfile.mockReturnValueOnce(new Promise(() => {}));
    await start();
    await i18n.changeLanguage("en");
    await start();
    expect(updateProfile.mock.calls).toEqual([[{ locale: "ja" }], [{ locale: "en" }]]);
    expect(readSecureNow(KEY)).toBe("en");
  });
});
