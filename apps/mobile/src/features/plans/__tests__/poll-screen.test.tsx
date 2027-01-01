import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { create, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PollScreen } from "../polls/poll-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() },
  Stack: {
    Screen: ({ options }: { options?: { headerRight?: () => ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };

/** Yui asks about two days; she said ○ to the first and × to the second. */
const POLL = create(plans.PollSchema, {
  id: "poll-1",
  shortId: "abc",
  title: "文化祭の打ち上げ",
  creator: YUI,
  timeZone: "Asia/Tokyo",
  status: plans.PollStatus.OPEN,
  slots: [
    { id: "s1", start: { case: "date", value: "2026-12-24" }, yesCount: 1 },
    { id: "s2", start: { case: "date", value: "2026-12-25" }, noCount: 1 },
  ],
  participants: [
    {
      user: YUI,
      answers: [
        { slotId: "s1", answer: plans.PollAnswer.YES },
        { slotId: "s2", answer: plans.PollAnswer.NO },
      ],
      comment: "イブがいいな",
    },
    { user: ME, invited: true },
  ],
  participantCount: 2,
  answeredCount: 1,
  bestSlotId: "s1",
});

function signIn(poll = POLL) {
  const sent: { method: string; request: unknown }[] = [];
  const service = {
    getPoll: async () => ({ poll }),
    answerPoll: async (request: { answers: plans.SlotAnswer[] }) => {
      sent.push({ method: "answerPoll", request });
      return { poll: { ...POLL, answeredByMe: true, answeredCount: 2 } };
    },
    leavePoll: async (request: unknown) => {
      sent.push({ method: "leavePoll", request });
      return {};
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: ME, timeZone: "Asia/Tokyo" } },
  } as never);
  return sent;
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PollScreen pollId="abc" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("poll-screen");
}

describe("date polls", () => {
  it("shows the best day and everyone's answers", async () => {
    signIn();
    await show();
    expect(within(screen.getByTestId("poll-best")).getByText(/12月24日/)).toBeOnTheScreen();
    expect(screen.getByTestId("poll-grid")).toBeOnTheScreen();
    expect(screen.getByText("「イブがいいな」")).toBeOnTheScreen();
    expect(screen.getByTestId("poll-answered")).toHaveTextContent("1/2人が回答");
  });

  it("answers ○ and △ per day and sends them together with a comment", async () => {
    const sent = signIn();
    await show();
    await firstChange(() => fireEvent.press(screen.getByTestId("poll-slot-0-yes")));
    await act(() => fireEvent.press(screen.getByTestId("poll-slot-1-maybe")));
    await act(() => fireEvent.changeText(screen.getByTestId("poll-comment"), " 夜なら "));
    await act(() => fireEvent.press(screen.getByTestId("poll-send")));
    expect(sent).toEqual([
      {
        method: "answerPoll",
        request: {
          pollId: "poll-1",
          answers: [
            { slotId: "s1", answer: plans.PollAnswer.YES },
            { slotId: "s2", answer: plans.PollAnswer.MAYBE },
          ],
          comment: "夜なら",
        },
      },
    ]);
    expect(await screen.findByText("回答を更新する")).toBeOnTheScreen();
  });

  it("shows the link to hand on, while it lets friends in", async () => {
    signIn({ ...POLL, openToFriends: true });
    await show();
    expect(screen.getByTestId("poll-share-link")).toBeOnTheScreen();
    await screen.unmount();
    signIn();
    await show();
    expect(screen.queryByTestId("poll-share-link")).toBeNull();
  });

  it("leaves a poll someone else made, after asking", async () => {
    const sent = signIn();
    await show();
    await act(() => fireEvent.press(screen.getByTestId("poll-menu")));
    await act(() => fireEvent.press(screen.getByText("抜ける")));
    await answerNextConfirm(true);
    expect(sent).toEqual([{ method: "leavePoll", request: { pollId: "poll-1" } }]);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/plans?tab=polls"));
  });
});
