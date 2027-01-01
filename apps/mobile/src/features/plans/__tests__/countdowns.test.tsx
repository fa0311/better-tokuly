import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, plans } from "@tokuly/api";
import { combine } from "@tokuly/core/plans";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NewButton } from "#/components/new-button";
import { rememberSession } from "#/features/session/kept";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CountdownScreen } from "../countdowns/countdown-screen";
import { DaysList } from "../days/days-list";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() },
}));
jest.mock("@react-native-community/datetimepicker", () =>
  require("../../../components/datetimepicker.mock"),
);

const mockKept = new Map<string, string>();
jest.mock("#/platform/kept", () => ({
  readKept: async (name: string) => mockKept.get(name) ?? null,
  writeKept: (name: string, text: string) => void mockKept.set(name, text),
  removeKept: (name: string) => void mockKept.delete(name),
}));

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };

const FESTIVAL = create(plans.CountdownSchema, {
  id: "cd-1",
  owner: ME,
  title: "文化祭",
  emoji: "🏮",
  date: "2026-12-24",
  nextDate: "2026-12-24",
  daysLeft: 23,
  sharing: plans.CountdownSharing.PRIVATE,
});
const LIVE = create(plans.CountdownSchema, {
  id: "cd-2",
  owner: YUI,
  title: "ライブ",
  emoji: "🎤",
  date: "2026-12-02",
  nextDate: "2026-12-02",
  daysLeft: 1,
});

function signIn(sessionId = "s1") {
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: ME, timeZone: "Asia/Tokyo" } },
  } as never);
}

function server() {
  const sent: { method: string; request: unknown }[] = [];
  const service = {
    listCountdowns: async () => ({ countdowns: [FESTIVAL, LIVE] }),
    listExams: async () => ({ exams: [] }),
    listAnniversaries: async () => ({ anniversaries: [] }),
    getCountdown: async ({ countdownId }: { countdownId: string }) => ({
      countdown: countdownId === LIVE.id ? LIVE : FESTIVAL,
    }),
    listFriends: async () => ({ friends: [{ user: YUI }] }),
    createCountdown: async (request: unknown) => {
      sent.push({ method: "createCountdown", request });
      return { countdown: { ...FESTIVAL, id: "cd-new" } };
    },
    updateCountdown: async (request: unknown) => {
      sent.push({ method: "updateCountdown", request });
      return { countdown: { ...FESTIVAL, sharing: plans.CountdownSharing.PROFILE } };
    },
    deleteCountdown: async (request: unknown) => {
      sent.push({ method: "deleteCountdown", request });
      return {};
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  signIn();
  return { sent, service };
}

const NEW = "あたらしくつくる";

/** The tab as its screen holds it, with the button of the screen's header. */
function Countdowns() {
  const [making, setMaking] = useState(false);
  return (
    <>
      <NewButton testID="countdowns-new" onPress={() => setMaking(true)}>
        {NEW}
      </NewButton>
      <DaysList making={making} onMaking={setMaking} />
    </>
  );
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  mockKept.clear();
  (AppState as { currentState: string }).currentState = "active";
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date("2026-12-01T03:00:00Z"), advanceTimers: true });
});
afterEach(() => jest.useRealTimers());

describe("countdowns", () => {
  it("shows mine and a friend's, with the days left", async () => {
    server();
    await show(<Countdowns />);
    expect(await screen.findByTestId("countdown-card-cd-1")).toHaveTextContent(
      /文化祭.*あと.*23.*日/,
    );
    expect(screen.getByTestId("countdown-card-cd-2")).toHaveTextContent(/ライブ/);
  });

  it("makes one from a preset, on a day picked from the calendar", async () => {
    const { sent } = server();
    await show(<Countdowns />);
    await act(() => fireEvent.press(screen.getByTestId("countdowns-new")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-preset-exam")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-date")));
    const picker = screen.getByTestId("plan-date-picker");
    await act(() => picker.props.onValueChange({}, combine("2027-01-20", "12:00", "Asia/Tokyo")));
    await act(() => fireEvent.press(screen.getByTestId("plan-picker-confirm")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-save")));
    expect(sent).toEqual([
      {
        method: "createCountdown",
        request: {
          title: "テスト",
          emoji: "📝",
          date: "2027-01-20",
          repeatsYearly: false,
          sharing: plans.CountdownSharing.PRIVATE,
          sharedWithIds: [],
        },
      },
    ]);
    expect(router.push).toHaveBeenCalledWith("/plans/countdowns/cd-new");
  });

  it("says what is missing where it is missing, and sends nothing", async () => {
    const { sent } = server();
    await show(<Countdowns />);
    await act(() => fireEvent.press(screen.getByTestId("countdowns-new")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-sharing")));
    await act(async () => fireEvent.press(await screen.findByTestId("countdown-sharing-chosen")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-save")));
    expect(sent).toEqual([]);
    expect(screen.getByText("タイトルを書いてね")).toBeOnTheScreen();
    expect(screen.getByText("日にちを見直してね")).toBeOnTheScreen();
    expect(screen.getByText("共有するともだちをえらんでね")).toBeOnTheScreen();
  });

  it("pins my countdown to the profile, and deletes it after asking", async () => {
    const { sent } = server();
    await show(<CountdownScreen countdownId="cd-1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("countdown-pin")));
    expect(sent[0]).toEqual({
      method: "updateCountdown",
      request: { countdownId: "cd-1", sharing: plans.CountdownSharing.PROFILE, sharedWithIds: [] },
    });

    await act(() => fireEvent.press(screen.getByTestId("countdown-delete")));
    await answerNextConfirm(true);
    expect(sent.at(-1)).toEqual({ method: "deleteCountdown", request: { countdownId: "cd-1" } });
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/plans?tab=moments"));
  });

  it("shows a friend's countdown as theirs, with nothing to change", async () => {
    server();
    await show(<CountdownScreen countdownId="cd-2" />);
    expect(await screen.findByText("ゆいが共有してくれたよ")).toBeOnTheScreen();
    expect(screen.queryByTestId("countdown-pin")).toBeNull();
  });

  it("says to its owner who sees it", async () => {
    const { service } = server();
    service.getCountdown = async () => ({
      countdown: {
        ...FESTIVAL,
        sharing: plans.CountdownSharing.CHOSEN,
        sharedWith: [YUI],
      } as never,
    });
    await show(<CountdownScreen countdownId="cd-1" />);
    expect(await screen.findByTestId("countdown-who-sees")).toHaveTextContent(/1人.*ゆい/);
  });

  it("celebrates the day itself, by itself once, and again when asked", async () => {
    const { service } = server();
    service.getCountdown = async () => ({ countdown: { ...FESTIVAL, daysLeft: 0 } });
    rememberSession(useSessionStore.getState().state);
    await show(<CountdownScreen countdownId="cd-1" />);
    expect(await screen.findByTestId("today-moment")).toHaveTextContent(/文化祭/);
    await act(() => fireEvent.press(screen.getByTestId("today-moment-close")));
    expect(screen.queryByTestId("today-moment")).toBeNull();
    await screen.unmount();

    await show(<CountdownScreen countdownId="cd-1" />);
    const again = await screen.findByTestId("countdown-celebrate");
    await act(async () => {});
    expect(screen.queryByTestId("today-moment")).toBeNull();
    await act(() => fireEvent.press(again));
    expect(screen.getByTestId("today-moment")).toBeOnTheScreen();
  });

  it("does not celebrate before its day", async () => {
    server();
    await show(<CountdownScreen countdownId="cd-1" />);
    await screen.findByTestId("countdown-number");
    await act(async () => {});
    expect(screen.queryByTestId("today-moment")).toBeNull();
    expect(screen.queryByTestId("countdown-celebrate")).toBeNull();
  });

  it("takes any emoji, and shows one that is not among the quick ones", async () => {
    server();
    await show(<Countdowns />);
    await act(() => fireEvent.press(screen.getByTestId("countdowns-new")));
    await act(() => fireEvent.press(screen.getByTestId("countdown-emoji-any")));
    await act(async () => fireEvent.changeText(await screen.findByTestId("emoji-search"), "🦀"));
    await act(async () => fireEvent.press(await screen.findByTestId("emoji-🦀")));
    await waitFor(() => expect(screen.getByTestId("countdown-emoji-any")).toHaveTextContent("🦀"));
  });

  it("leaves the screen alone when the deletion's account was switched away", async () => {
    const { sent, service } = server();
    service.deleteCountdown = async (request: unknown) => {
      sent.push({ method: "deleteCountdown", request });
      signIn("another-account");
      return {};
    };
    await show(<CountdownScreen countdownId="cd-1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("countdown-delete")));
    await answerNextConfirm(true);
    expect(sent).toHaveLength(1);
    expect(router.dismissTo).not.toHaveBeenCalled();
  });
});
