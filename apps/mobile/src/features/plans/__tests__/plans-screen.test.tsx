import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { create, plans } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { PlansScreen } from "../plans-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: () => ({}),
}));

const ME = { id: "me", handle: "me", displayName: "わたし" };
const TODAY = create(plans.CountdownSchema, {
  id: "cd-1",
  owner: ME,
  title: "文化祭",
  emoji: "🏮",
  date: "2026-12-24",
  nextDate: "2026-12-24",
  daysLeft: 0,
});

describe("the plans", () => {
  it("keeps what is under today's countdown out of sight until it is known", async () => {
    let answer = (_: object) => {};
    const service = {
      listCountdowns: () => new Promise<object>((resolve) => (answer = resolve)),
      listPlans: async ({ filter }: { filter: plans.PlanListFilter }) => ({
        plans:
          filter === plans.PlanListFilter.INVITED ? [create(plans.PlanSchema, { id: "p1" })] : [],
      }),
      listPolls: async () => ({ polls: [] }),
      listFreeFriends: async () => ({ statuses: [] }),
    };
    jest.mocked(api).mockReturnValue({ service: () => service } as never);
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "s1", me: { user: ME, timeZone: "Asia/Tokyo" } },
    } as never);
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 360, height: 720 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={testQueryClient()}>
          <PlansScreen />
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
    expect(screen.queryByTestId("plans-tab-polls")).toBeNull();
    await act(async () => answer({ countdowns: [TODAY] }));
    expect(screen.getByTestId("plans-today-cd-1")).toHaveTextContent(/今日がその日！.*文化祭/);
    expect(screen.getByTestId("plans-tab-polls")).toBeOnTheScreen();
    expect(screen.getAllByTestId("corner-count")[0]).toHaveTextContent("1");
  });
});
