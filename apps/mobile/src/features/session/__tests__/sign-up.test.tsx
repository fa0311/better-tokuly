import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, identity } from "@tokuly/api";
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
    getAuthCapabilities: async () => ({ capabilities: { passwordMinScore: 2 } }),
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

test("a birthday comes only from what was turned and confirmed", async () => {
  await open();
  await type("password", "correct horse battery");
  const button = screen.getByTestId("sign-up-birthdate");
  const chosen = () => button.props.accessibilityValue.text;

  // Confirmed where the wheels opened: today is nobody's answer.
  await fireEvent.press(button);
  await fireEvent.press(screen.getByTestId("sign-up-birthdate-picker-confirm"));
  expect(chosen()).toBe("日付をえらぶ");

  // Turned, not confirmed.
  await fireEvent.press(button);
  const picker = screen.getByTestId("sign-up-birthdate-date-picker");
  await fireEvent(picker, "valueChange", {}, new Date("2000-04-01T00:00:00Z"));
  expect(chosen()).toBe("日付をえらぶ");

  await fireEvent.press(screen.getByTestId("sign-up-birthdate-picker-confirm"));
  expect(chosen()).toBe("2000年4月1日");
});

test("an answer that belongs to no field stands in the room kept above the button", async () => {
  mockSignUp.mockRejectedValue(
    new ConnectError("slow", Code.ResourceExhausted, { "x-tokuly-error": "RATE_LIMITED" }),
  );
  await open();
  expect(screen.getByTestId("sign-up-problem")).toHaveTextContent("");
  await fill("2000-04-02");
  await submit();
  await waitFor(() =>
    expect(screen.getByTestId("sign-up-problem")).toHaveTextContent(
      "ちょっと待ってから、もう一度ためしてね",
    ),
  );
});

test("the server's refusal of an age stands at the birthday until it changes", async () => {
  mockSignUp.mockRejectedValue(
    new ConnectError("too young", Code.PermissionDenied, { "x-tokuly-error": "AGE_RESTRICTED" }, [
      {
        desc: identity.AgeRestrictedSchema,
        value: create(identity.AgeRestrictedSchema, { minAge: 16 }),
      },
    ]),
  );
  await open();
  await fill("2020-01-01");
  await submit();
  const refusal = "ごめんなさい、Tokulyは16歳から使えるよ";
  expect(await screen.findByText(refusal)).toBeOnTheScreen();
  expect(mockEnter).not.toHaveBeenCalled();
});

test("says while it is typed whether a password is easy to guess, and leaves the answer to the server", async () => {
  const easy = "よくある言葉や並び、自分の名前に近くて、推測されやすいパスワードだよ";
  await open();
  await type("handle", "haru_0412");
  await type("password", "haru2010");
  expect(await screen.findByText(easy)).toBeOnTheScreen();
  await type("password", "correct horse battery");
  expect(await screen.findByText("かんたんには推測されないパスワードだよ")).toBeOnTheScreen();
  await type("password", "short");
  expect(await screen.findByText("8文字以上")).toBeOnTheScreen();

  mockSignUp.mockRejectedValue(new ConnectError("no", Code.InvalidArgument, undefined, []));
  await fill("2000-04-02");
  await type("password", "haru2010");
  await submit();
  await waitFor(() => expect(mockSignUp).toHaveBeenCalled());
});
