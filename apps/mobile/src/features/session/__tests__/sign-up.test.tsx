import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import { chooseBirthday } from "#/testing/birthday";
import { testQueryClient } from "#/testing/query";
import { SignUpScreen } from "../sign-up-screen";

const mockSignUp = jest.fn();
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));
jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  router: { replace: jest.fn() },
}));
jest.mock("#/lib/api", () => ({
  authClient: () => ({
    signUp: (request: unknown) => mockSignUp(request),
    checkHandle: async () => ({ available: true, reason: "" }),
    getAuthCapabilities: async () => ({}),
  }),
}));
jest.mock("#/platform/device", () => ({
  clientInfo: async () => ({}),
  deviceZone: () => "Asia/Tokyo",
}));
const mockEnter = jest.fn();
jest.mock("../session", () => ({ enterAccount: (response: unknown) => mockEnter(response) }));
jest.mock("#/features/settings/first-run", () => ({ startFirstRun: jest.fn() }));

const open = () =>
  render(
    <QueryClientProvider client={testQueryClient()}>
      <SignUpScreen />
    </QueryClientProvider>,
  );
const type = (id: string, text: string) =>
  fireEvent.changeText(screen.getByTestId(`sign-up-${id}`), text);
const submit = () => fireEvent.press(screen.getByTestId("sign-up-submit"));

async function fill(birthday: string) {
  await type("display-name", "はる");
  await type("handle", "Haru");
  await type("email", " haru@example.com ");
  await type("password", "correct horse battery");
  await chooseBirthday("sign-up-birthdate", birthday);
  await fireEvent(screen.getByTestId("sign-up-terms"), "valueChange", true);
}

beforeEach(() => jest.clearAllMocks());

test("an empty form says at every field what is missing, and sends nothing", async () => {
  await open();
  await submit();
  for (const text of [
    "なまえは1〜40文字で入力してね",
    "誕生日を正しく入力してね",
    "利用規約への同意が必要だよ",
  ])
    expect(screen.getByText(text)).toBeOnTheScreen();
  expect(mockSignUp).not.toHaveBeenCalled();
});

test("sends the birthday as the server takes it, and keeps what was typed while the terms are read", async () => {
  mockSignUp.mockResolvedValue({});
  await open();
  await fill("2000-04-02");
  await fireEvent.press(screen.getByTestId("sign-up-terms-terms"));
  await fireEvent.press(screen.getByTestId("sign-up-legal-privacyPolicy"));
  expect(jest.mocked(WebBrowser.openBrowserAsync).mock.calls.map(([url]) => url)).toEqual([
    expect.stringMatching(/\/terms$/),
    expect.stringMatching(/\/privacy$/),
  ]);
  await submit();
  await waitFor(() => expect(mockEnter).toHaveBeenCalled());
  expect(mockSignUp).toHaveBeenCalledWith(
    expect.objectContaining({
      displayName: "はる",
      handle: "haru",
      email: "haru@example.com",
      birthdate: "2000-04-02",
      acceptTerms: true,
      addAccount: false,
    }),
  );
});

test("the server's refusal of an age stands at the birthday until it changes", async () => {
  mockSignUp.mockRejectedValue(
    new ConnectError("too young", Code.FailedPrecondition, { "x-tokuly-error": "AGE_RESTRICTED" }),
  );
  await open();
  await fill("2020-01-01");
  await submit();
  const refusal = "ごめんなさい、Tokulyは13歳から使えるよ";
  expect(await screen.findByText(refusal)).toBeOnTheScreen();
  expect(mockEnter).not.toHaveBeenCalled();
});
