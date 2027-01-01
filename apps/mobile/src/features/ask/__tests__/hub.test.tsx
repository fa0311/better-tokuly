import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ask, create } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { HubScreen } from "../hub-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ user: { id: "me", handle: "sakura" } }),
}));

const rowIds = () => screen.getAllByTestId(/^ask-.*-row$/).map(({ props }) => props.testID);

it("has its rows from the start, says what waits behind them, and shows what friends ask", async () => {
  let arrive = () => {};
  const read = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getSettings: async () => ({ settings: create(ask.SettingsSchema, { boxOpen: true }) }),
      getInboxCounts: async () => {
        await read;
        return { counts: { unread: 2, answered: 7 } };
      },
      getBox: async () => {
        await read;
        return { box: create(ask.QuestionBoxSchema, { answerCount: 5 }) };
      },
      getFlameSummary: async () => {
        await read;
        return { summary: create(ask.FlameSummarySchema, { total: 9, unseen: 1 }) };
      },
      listFriendPrompts: async () => ({
        prompts: ["p1", "p2", "p3", "p4"].map((id) => create(ask.PromptSchema, { id, text: id })),
      }),
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <HubScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("ask-inbox-row");
  const before = rowIds();
  expect(before).toEqual(
    ["inbox", "myAnswers", "sent", "polls", "prompts", "flames", "settings"].map(
      (page) => `ask-${page}-row`,
    ),
  );
  await act(async () => arrive());
  expect(await screen.findByText("新着 2件")).toBeOnTheScreen();
  // What anybody can read, not every question that was answered.
  expect(screen.getByText("5件 公開中")).toBeOnTheScreen();
  expect(screen.getByText("9こ")).toBeOnTheScreen();
  expect(rowIds()).toEqual(before);
  expect(await screen.findByTestId("prompt-card-p3")).toBeOnTheScreen();
  expect(screen.queryByTestId("prompt-card-p4")).toBeNull();
  await fireEvent.press(screen.getByTestId("ask-myAnswers-row"));
  expect(router.push).toHaveBeenCalledWith("/ask/u/sakura");
});
