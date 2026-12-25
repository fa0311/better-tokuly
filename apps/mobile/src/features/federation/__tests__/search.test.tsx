import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, federation } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { FederationScreen } from "../federation-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const lookUp = jest.fn();

beforeEach(() => {
  lookUp.mockReset().mockResolvedValue({
    account: create(federation.RemoteAccountSchema, {
      actorUrl: "https://a.example/users/bob",
      address: "@bob@a.example",
    }),
  });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getFederationSettings: async () =>
        create(federation.GetFederationSettingsResponseSchema, {
          settings: { enabled: true, address: "@haru@tokuly.example" },
        }),
      lookUpRemoteAccount: lookUp,
      listRemoteFollowing: async () => ({ accounts: [] }),
      listHiddenRemoteServers: async () => ({ hosts: [] }),
    }),
  } as never);
});

it("looks for no account elsewhere until its address can be one, and says so under it", async () => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <FederationScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await fireEvent.changeText(await screen.findByTestId("federation-search"), "bob");
  await fireEvent.press(screen.getByTestId("federation-find"));
  expect(await screen.findByRole("alert")).toHaveTextContent(/@name@server.example/);
  expect(lookUp).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByTestId("federation-search"), " bob@a.example ");
  expect(screen.queryByRole("alert")).toBeNull();
  await fireEvent.press(screen.getByTestId("federation-find"));
  await waitFor(() =>
    expect(lookUp).toHaveBeenCalledWith({ address: "@bob@a.example" }, expect.anything()),
  );
});
