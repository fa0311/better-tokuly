import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, school } from "@tokuly/api";
import { mondayOf } from "@tokuly/core/school";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { Ranking } from "../ranking";
import { SchoolSettingsScreen } from "../settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

/** The school services of one account: what was saved is in `saved`, the weeks asked for in `weeks`. */
function signIn({ joined = true, refuse = false, failWeek = false } = {}) {
  const saved: Record<string, unknown>[] = [];
  const weeks: string[] = [];
  let settings = create(school.SchoolSettingsSchema, {
    dailyGoalMinutes: 60,
    joinRanking: joined,
    assignmentReminders: true,
  });
  const service = {
    getSchoolSettings: async () => ({ settings }),
    updateSchoolSettings: async (change: Record<string, unknown>) => {
      saved.push(change);
      if (refuse) throw new ConnectError("offline", Code.Unavailable);
      settings = { ...settings, ...change } as school.SchoolSettings;
      return { settings };
    },
    getStudyRanking: async ({ anchorDate }: { anchorDate: string }) => {
      weeks.push(anchorDate);
      if (failWeek && anchorDate && weeks.filter((week) => week === anchorDate).length === 1)
        throw new ConnectError("offline", Code.Unavailable);
      return create(school.GetStudyRankingResponseSchema, {
        joined: settings.joinRanking,
        entries: settings.joinRanking
          ? [
              { rank: 1, seconds: 7200, user: { id: "u1", handle: "aoi", displayName: "あおい" } },
              { rank: 2, seconds: 3600, me: true, user: { id: "me", handle: "me" } },
            ]
          : [],
      });
    },
    getStudyHeatmap: async () => ({
      startDate: "2026-01-05",
      endDate: "2026-12-28",
      days: [],
      totalSeconds: 0,
    }),
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return { saved, weeks };
}

const show = (what: React.ReactNode) =>
  render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {what}
    </QueryClientProvider>,
  );

describe("the school's settings", () => {
  it("saves a switch as it moves, and a number once its field is left, within what the server takes", async () => {
    const { saved } = signIn();
    await show(<SchoolSettingsScreen />);
    await fireEvent(await screen.findByTestId("school-settings-assignments"), "valueChange", false);
    await waitFor(() => expect(saved).toEqual([{ assignmentReminders: false }]));

    const goal = screen.getByTestId("school-settings-goal");
    await fireEvent.changeText(goal, "9999");
    expect(saved).toHaveLength(1);
    await fireEvent(goal, "endEditing");
    await waitFor(() => expect(saved[1]).toEqual({ dailyGoalMinutes: 1440 }));

    // One length of the pomodoro is sent with the others as they stand.
    const rest = screen.getByTestId("school-settings-breakMinutes");
    await fireEvent.changeText(rest, "10");
    await fireEvent(rest, "endEditing");
    await waitFor(() =>
      expect(saved[2]).toEqual({
        pomodoro: { workMinutes: 25, breakMinutes: 10, longBreakMinutes: 15, rounds: 4 },
      }),
    );
  });

  it("asks who sees that one is studying in the words every audience has", async () => {
    signIn();
    await show(<SchoolSettingsScreen />);
    expect(await screen.findByText("勉強中を見られる人")).toBeTruthy();
    expect(screen.getByText("ともだち")).toBeTruthy();
  });

  it("saves a number typed on a screen that is left without leaving the field", async () => {
    const { saved } = signIn();
    const view = await show(<SchoolSettingsScreen />);
    await fireEvent.changeText(await screen.findByTestId("school-settings-goal"), "90");
    await view.unmount();
    await waitFor(() => expect(saved).toEqual([{ dailyGoalMinutes: 90 }]));
  });

  it("puts back what the server did not take", async () => {
    const { saved } = signIn({ refuse: true });
    await show(<SchoolSettingsScreen />);
    await fireEvent(await screen.findByTestId("school-settings-ranking"), "valueChange", false);
    await waitFor(() => expect(saved).toHaveLength(1));
    await waitFor(() =>
      expect(screen.getByTestId("school-settings-ranking").props.value).toBe(true),
    );
  });
});

describe("the ranking", () => {
  it("is joined from its card, and then shows the week", async () => {
    const { saved } = signIn({ joined: false });
    await show(<Ranking />);
    await fireEvent.press(await screen.findByTestId("ranking-join"));
    expect(await screen.findByTestId("ranking-aoi")).toBeTruthy();
    expect(saved).toEqual([{ joinRanking: true }]);
    await fireEvent.press(screen.getByTestId("ranking-aoi"));
    expect(await screen.findByTestId("school-heatmap")).toBeTruthy();
  });

  it("keeps its weeks to choose from when one cannot be read, and reads it again", async () => {
    const { weeks } = signIn({ failWeek: true });
    await show(<Ranking />);
    await fireEvent.press(await screen.findByTestId("ranking-previous"));
    await fireEvent.press(await screen.findByTestId("ranking-failed-retry"));
    expect(screen.getByTestId("ranking-previous")).toBeTruthy();
    expect(await screen.findByTestId("ranking-aoi")).toBeTruthy();
    expect(mondayOf(weeks[1] ?? "")).toBe(weeks[1]);
    await fireEvent.press(screen.getByTestId("ranking-next"));
    await waitFor(() => expect(screen.getByTestId("ranking-next")).toBeDisabled());
  });
});
