import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import { router } from "expo-router";
import { testQueryClient } from "#/testing/query";
import { PasswordResetScreen } from "../password-reset-screen";
import { SignInScreen } from "../sign-in-screen";
import { SignUpScreen } from "../sign-up-screen";

const mockRequest = jest.fn();
jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
}));
jest.mock("#/lib/api", () => ({
  authClient: () => ({
    requestPasswordReset: (request: unknown) => mockRequest(request),
    getAuthCapabilities: async () => ({ capabilities: {} }),
  }),
}));
jest.mock("../session", () => ({ enterAccount: jest.fn() }));

beforeEach(() => jest.clearAllMocks());

test("asks for the mail, says what was wrong, then that it was sent, and leads back", async () => {
  mockRequest.mockRejectedValueOnce(new ConnectError("no", Code.Unavailable)).mockResolvedValue({});
  await render(<PasswordResetScreen />);
  await fireEvent.changeText(screen.getByTestId("password-reset-email"), " haru@example.com ");
  await fireEvent.press(screen.getByTestId("password-reset-submit"));
  expect(await screen.findByTestId("password-reset-problem")).not.toBeEmptyElement();
  await fireEvent.press(screen.getByTestId("password-reset-submit"));
  expect(await screen.findByTestId("password-reset-sent")).toBeOnTheScreen();
  expect(mockRequest).toHaveBeenLastCalledWith(
    expect.objectContaining({ email: "haru@example.com" }),
  );
  await fireEvent.press(screen.getByTestId("password-reset-back"));
  expect(router.back).toHaveBeenCalled();
});

test("adding an account offers a forgotten password and a new account too, each on the way to the same place", async () => {
  const client = testQueryClient();
  const show = (element: React.ReactElement) =>
    render(<QueryClientProvider client={client}>{element}</QueryClientProvider>);
  await show(<SignInScreen add next="/settings/connections" />);
  await waitFor(() => expect(screen.getByTestId("sign-in-forgot")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("sign-in-forgot"));
  expect(router.push).toHaveBeenCalledWith("/add-account-reset");
  await fireEvent.press(screen.getByTestId("sign-in-to-sign-up"));
  const params = { next: "/settings/connections" };
  expect(router.replace).toHaveBeenLastCalledWith({ pathname: "/create-account", params });
  await show(<SignUpScreen add next="/settings/connections" />);
  await fireEvent.press(screen.getByTestId("sign-up-to-sign-in"));
  expect(router.replace).toHaveBeenLastCalledWith({ pathname: "/add-account", params });
});
