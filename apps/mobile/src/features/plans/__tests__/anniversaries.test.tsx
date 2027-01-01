import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, plans, school } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { AnniversaryScreen } from "../anniversaries/anniversary-screen";
import { BirthdaysSection } from "../anniversaries/birthdays";
import { DaysList } from "../days/days-list";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => true) },
  Stack: { Screen: () => null },
}));
jest.mock("@react-native-community/datetimepicker", () =>
  require("../../../components/datetimepicker.mock"),
);

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };

const FRIENDSHIP = create(plans.AnniversarySchema, {
  id: "an-1",
  kind: plans.AnniversaryKind.FRIENDSHIP,
  status: plans.AnniversaryStatus.ACTIVE,
  partner: YUI,
  startDate: "2026-04-08",
  days: 237,
  upcoming: [
    {
      kind: plans.MilestoneKind.DAYS,
      number: 300,
      date: "2027-02-02",
      daysLeft: 63,
      label: { ja: "300日記念日", en: "300 days" },
    },
  ],
});
const INVITATION = create(plans.AnniversarySchema, {
  id: "an-2",
  kind: plans.AnniversaryKind.COUPLE,
  status: plans.AnniversaryStatus.PENDING,
  partner: AOI,
  startDate: "2026-11-01",
});

const EXAM = create(school.ExamSchema, {
  id: "ex-1",
  name: "期末テスト",
  startDate: "2026-12-09",
  endDate: "2026-12-11",
  status: school.ExamStatus.UPCOMING,
  daysUntilStart: 8,
  daysLeft: 11,
});

function signIn(sessionId = "s1") {
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: ME, timeZone: "Asia/Tokyo" } },
  } as never);
}

function server() {
  const sent: { method: string; request: unknown }[] = [];
  // The counter as the server has it now.
  let friendship = FRIENDSHIP;
  const write =
    (method: string, answer: () => object = () => ({ anniversary: FRIENDSHIP })) =>
    async (request: unknown) => {
      sent.push({ method, request });
      return answer();
    };
  const service = {
    listAnniversaries: async () => ({ anniversaries: [friendship, INVITATION] }),
    listCountdowns: async () => ({ countdowns: [] }),
    listExams: async () => ({ exams: [EXAM] }),
    listBirthdays: async () => ({
      birthdays: [{ user: AOI, month: 12, day: 1, nextDate: "2026-12-01", daysLeft: 0 }],
    }),
    getPlansSettings: async () => ({ settings: { shareBirthday: false } }),
    listFriends: async () => ({ friends: [{ user: YUI }, { user: AOI }] }),
    startFriendshipCounter: write("startFriendshipCounter"),
    inviteCouple: write("inviteCouple"),
    respondCoupleInvite: write("respondCoupleInvite", () => ({ anniversary: INVITATION })),
    updateAnniversary: write("updateAnniversary", () => {
      friendship = { ...FRIENDSHIP, countStartDay: true, days: 238 };
      return { anniversary: friendship };
    }),
    endAnniversary: write("endAnniversary", () => ({})),
    updatePlansSettings: write("updatePlansSettings", () => ({
      settings: { shareBirthday: true },
    })),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  signIn();
  return { sent, service };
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

const confirmLast = async () => {
  await answerNextConfirm(true);
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date("2026-12-01T03:00:00Z"), advanceTimers: true });
});
afterEach(() => jest.useRealTimers());

describe("day counters and birthdays", () => {
  it("lists a counter with its count and next milestone, an exam, and an invitation waiting", async () => {
    server();
    await show(<DaysList making={false} onMaking={jest.fn()} />);
    expect(await screen.findByTestId("anniversary-card-an-1")).toHaveTextContent(
      /ゆいと.*ともだち記念日.*237日.*300日記念日.*あと.*63.*日/,
    );
    expect(screen.getByTestId("anniversary-card-an-2")).toHaveTextContent(/おさそいが来てるよ！/);
    expect(screen.getByTestId("exam-card-ex-1")).toHaveTextContent(/期末テスト.*あと.*8.*日/);
    await fireEvent.press(screen.getByTestId("exam-card-ex-1"));
    expect(router.push).toHaveBeenLastCalledWith("/school/exam?examId=ex-1");
  });

  it("starts a counter with one friend", async () => {
    const { sent } = server();
    await show(<DaysList making={false} onMaking={jest.fn()} />);
    await act(async () => fireEvent.press(await screen.findByTestId("counters-new")));
    await act(() => fireEvent.press(screen.getByTestId("counter-friend")));
    await act(async () => fireEvent.press(await screen.findByTestId("counter-friend-picker-aoi")));
    await act(() => fireEvent.press(screen.getByTestId("counter-start")));
    expect(sent).toEqual([
      { method: "startFriendshipCounter", request: { userId: "aoi", startDate: "" } },
    ]);
  });

  it("accepts a couple invitation", async () => {
    const { sent } = server();
    await show(<AnniversaryScreen anniversaryId="an-2" />);
    await act(async () => fireEvent.press(await screen.findByTestId("anniversary-accept")));
    expect(sent).toEqual([
      { method: "respondCoupleInvite", request: { anniversaryId: "an-2", accept: true } },
    ]);
  });

  it("changes how a counter counts, and ends it after asking", async () => {
    const { sent } = server();
    await show(<AnniversaryScreen anniversaryId="an-1" />);
    expect(await screen.findByTestId("anniversary-days")).toHaveTextContent("237");
    await act(() => fireEvent.press(screen.getByTestId("anniversary-count-nth")));
    expect(sent[0]).toEqual({
      method: "updateAnniversary",
      request: { anniversaryId: "an-1", countStartDay: true },
    });
    await waitFor(() => expect(screen.getByTestId("anniversary-days")).toHaveTextContent("238"));

    await act(() => fireEvent.press(screen.getByTestId("anniversary-end")));
    await confirmLast();
    expect(sent.at(-1)).toEqual({ method: "endAnniversary", request: { anniversaryId: "an-1" } });
    expect(router.back).toHaveBeenCalled();
  });

  it("shows whose birthday is today, and shares mine", async () => {
    const { sent } = server();
    await show(<BirthdaysSection />);
    expect(await screen.findByTestId("birthday-aoi")).toHaveTextContent(/あおい.*今日！/);
    await act(() => fireEvent(screen.getByTestId("birthday-share"), "valueChange", true));
    expect(sent).toEqual([{ method: "updatePlansSettings", request: { shareBirthday: true } }]);
  });

  it("leaves the screen alone when ending was overtaken by an account switch", async () => {
    const { sent, service } = server();
    service.endAnniversary = async (request: unknown) => {
      sent.push({ method: "endAnniversary", request });
      signIn("another-account");
      return {};
    };
    await show(<AnniversaryScreen anniversaryId="an-1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("anniversary-end")));
    await confirmLast();
    expect(sent).toHaveLength(1);
    expect(router.back).not.toHaveBeenCalled();
  });

  it("celebrates the milestone on its day", async () => {
    (AppState as { currentState: string }).currentState = "active";
    const { service } = server();
    const [milestone] = FRIENDSHIP.upcoming;
    if (!milestone) throw new Error("no milestone");
    service.listAnniversaries = async () => ({
      anniversaries: [{ ...FRIENDSHIP, days: 300, upcoming: [{ ...milestone, daysLeft: 0 }] }],
    });
    await show(<AnniversaryScreen anniversaryId="an-1" />);
    expect(await screen.findByTestId("today-moment")).toHaveTextContent(/300日記念日/);
  });
});
