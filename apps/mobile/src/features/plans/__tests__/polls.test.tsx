import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { buildSlots } from "../polls/model";
import { PollScreen } from "../polls/poll-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => true) },
}));
jest.mock("@react-native-community/datetimepicker", () => {
  return require("../datetimepicker.mock");
});

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };

const POLL = create(plans.PollSchema, {
  id: "poll1",
  shortId: "abc",
  title: "打ち上げ",
  creator: ME,
  timeZone: "Asia/Tokyo",
  status: plans.PollStatus.OPEN,
  slots: [
    { id: "s1", start: { case: "date", value: "2026-12-24" }, yesCount: 1 },
    { id: "s2", start: { case: "date", value: "2026-12-25" } },
  ],
  participants: [
    { user: ME },
    {
      user: YUI,
      answers: [{ slotId: "s1", answer: plans.PollAnswer.YES }],
      comment: "夜なら",
    },
  ],
  participantCount: 2,
  answeredCount: 1,
  bestSlotId: "s1",
  mine: true,
});

function signIn() {
  const sent: { method: string; request: unknown }[] = [];
  const service = {
    getPoll: async () => ({ poll: POLL }),
    answerPoll: async (request: unknown) => {
      sent.push({ method: "answerPoll", request });
      return { poll: { ...POLL, answeredByMe: true } };
    },
    finalizePoll: async (request: unknown) => {
      sent.push({ method: "finalizePoll", request });
      return {
        poll: { ...POLL, status: plans.PollStatus.FINALIZED, finalSlotId: "s1", planId: "p9" },
        plan: create(plans.PlanSchema, { id: "p9", title: "打ち上げ" }),
      };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: "s1",
      me: { user: ME, timeZone: "Asia/Tokyo" },
    } as never,
  });
  return { sent };
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

describe("buildSlots", () => {
  it("makes a whole day of each day, or each day at the time on the account's clock", () => {
    expect(buildSlots(["2026-12-25", "2026-12-24", "2026-12-24"], null, "Asia/Tokyo")).toEqual([
      { start: { case: "date", value: "2026-12-24" } },
      { start: { case: "date", value: "2026-12-25" } },
    ]);
    const [slot] = buildSlots(["2026-12-24"], { start: "18:00", end: "21:00" }, "Asia/Tokyo");
    expect(slot?.start).toEqual({
      case: "startAt",
      value: expect.objectContaining({ seconds: BigInt(Date.UTC(2026, 11, 24, 9) / 1000) }),
    });
  });
});

describe("PollScreen", () => {
  it("sends the viewer's ○△× with a word", async () => {
    const { sent } = signIn();
    await show(<PollScreen pollId="poll1" />);
    expect(await screen.findByText("打ち上げ")).toBeOnTheScreen();
    expect(screen.getByText(/夜なら/)).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("poll-slot-0-yes")));
    await act(() => fireEvent.press(screen.getByTestId("poll-slot-1-no")));
    await act(() => fireEvent.changeText(screen.getByTestId("poll-comment"), " 楽しみ "));
    await act(() => fireEvent.press(screen.getByTestId("poll-send")));
    await waitFor(() =>
      expect(sent).toEqual([
        {
          method: "answerPoll",
          request: {
            pollId: "poll1",
            answers: [
              { slotId: "s1", answer: plans.PollAnswer.YES },
              { slotId: "s2", answer: plans.PollAnswer.NO },
            ],
            comment: "楽しみ",
          },
        },
      ]),
    );
  });

  it("lets its creator decide on the suggested day and opens the plan", async () => {
    const { sent } = signIn();
    await show(<PollScreen pollId="poll1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-finalize")));
    await act(() => fireEvent.press(screen.getByTestId("poll-finalize-confirm")));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/plans/p9"));
    expect(sent).toEqual([
      { method: "finalizePoll", request: { pollId: "poll1", slotId: "s1", description: "" } },
    ]);
  });
});
