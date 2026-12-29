import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { create, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PollNewScreen } from "../polls/poll-new-screen";
import { PollScreen } from "../polls/poll-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => true) },
  Stack: {
    Screen: ({ options }: { options?: { headerRight?: () => ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));
jest.mock("@react-native-community/datetimepicker", () =>
  require("../../../components/datetimepicker.mock"),
);

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };

/** My poll: two days, Yui answered ○ to the first. */
const POLL = create(plans.PollSchema, {
  id: "poll-1",
  shortId: "abc",
  title: "文化祭の打ち上げ",
  creator: ME,
  mine: true,
  timeZone: "Asia/Tokyo",
  status: plans.PollStatus.OPEN,
  slots: [
    { id: "s1", start: { case: "date", value: "2026-12-24" }, yesCount: 1 },
    { id: "s2", start: { case: "date", value: "2026-12-25" }, noCount: 1 },
  ],
  participants: [
    { user: ME },
    {
      user: YUI,
      invited: true,
      answers: [
        { slotId: "s1", answer: plans.PollAnswer.YES },
        { slotId: "s2", answer: plans.PollAnswer.NO },
      ],
    },
  ],
  participantCount: 2,
  answeredCount: 1,
  bestSlotId: "s1",
});

function signIn(sessionId = "s1") {
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: ME, timeZone: "Asia/Tokyo" } },
  } as never);
}

/** The API of the account in use, and every write it was sent. */
function server() {
  const sent: { method: string; request: unknown }[] = [];
  const write =
    (method: string, answer: (request: never) => object = () => ({ poll: POLL })) =>
    async (request: never) => {
      sent.push({ method, request });
      return answer(request);
    };
  const service = {
    getPoll: async () => ({ poll: POLL }),
    listFriends: async () => ({ friends: [{ user: YUI }, { user: AOI }] }),
    createPoll: write("createPoll", () => ({ poll: { ...POLL, id: "poll-2", shortId: "new" } })),
    finalizePoll: write("finalizePoll", () => ({
      poll: { ...POLL, status: plans.PollStatus.FINALIZED },
      plan: { id: "plan-9" },
    })),
    updatePoll: write("updatePoll"),
    inviteToPoll: write("inviteToPoll", () => ({ poll: POLL, invitedCount: 1 })),
    removePollParticipant: write("removePollParticipant"),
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

const confirmAlert = async () => {
  await answerNextConfirm(true);
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date("2026-12-01T03:00:00Z"), advanceTimers: true });
});
afterEach(() => jest.useRealTimers());

describe("making a date poll", () => {
  it("asks for a title, then sends the picked days and the friends asked", async () => {
    const { sent } = server();
    await show(<PollNewScreen />);
    await firstChange(() => fireEvent.press(screen.getByTestId("poll-day-picker-2026-12-06")));
    await act(() => fireEvent.press(screen.getByTestId("poll-day-picker-2026-12-05")));
    expect(screen.getByTestId("poll-form-slot-count")).toHaveTextContent("候補 2コ");

    await act(() => fireEvent.press(screen.getByTestId("poll-create")));
    expect(screen.getByText("タイトルを書いてね")).toBeOnTheScreen();
    expect(sent).toEqual([]);

    await act(() => fireEvent.changeText(screen.getByTestId("poll-form-title"), "打ち上げ"));
    await act(() => fireEvent.press(screen.getByTestId("poll-friend-open")));
    await act(async () => fireEvent.press(await screen.findByTestId("poll-friend-yui")));
    await act(() => fireEvent.press(screen.getByTestId("poll-friend-confirm")));
    await act(() => fireEvent.press(screen.getByTestId("poll-create")));
    expect(sent).toEqual([
      {
        method: "createPoll",
        request: expect.objectContaining({
          title: "打ち上げ",
          inviteeIds: ["yui"],
          openToFriends: true,
          timeZone: "Asia/Tokyo",
          slots: [
            { start: { case: "date", value: "2026-12-05" } },
            { start: { case: "date", value: "2026-12-06" } },
          ],
        }),
      },
    ]);
    expect(router.replace).toHaveBeenCalledWith("/plans/polls/new");
  });
});

describe("a poll the server refuses", () => {
  it("says it under its field, and what was typed stays", async () => {
    const { service } = server();
    service.updatePoll = async () => {
      throw new ConnectError("no", Code.InvalidArgument, { "x-tokuly-error": "TITLE_TOO_LONG" });
    };
    await show(<PollScreen pollId="abc" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-menu")));
    await act(() => fireEvent.press(screen.getByText("編集する")));
    await act(() => fireEvent.changeText(screen.getByTestId("poll-edit-title"), "打ち上げ！"));
    await act(() => fireEvent.press(screen.getByTestId("poll-edit-save")));
    expect(screen.getByRole("alert")).toBeOnTheScreen();
    expect(screen.getByTestId("poll-edit-title").props.value).toBe("打ち上げ！");
    expect(said).not.toHaveBeenCalled();
  });
});

describe("running my date poll", () => {
  it("decides a day, and the plan it became opens", async () => {
    const { sent } = server();
    await show(<PollScreen pollId="abc" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-finalize-open")));
    await act(() => fireEvent.press(screen.getByTestId("poll-finalize-slot-1")));
    await act(() => fireEvent.changeText(screen.getByTestId("poll-finalize-place"), " 駅前 "));
    await act(() => fireEvent.press(screen.getByTestId("poll-finalize-confirm")));
    expect(sent).toEqual([
      {
        method: "finalizePoll",
        request: {
          pollId: "poll-1",
          slotId: "s2",
          emoji: "",
          place: { name: "駅前" },
          description: "",
        },
      },
    ]);
    expect(router.push).toHaveBeenCalledWith("/plans/plan-9");
  });

  it("takes a day out and changes the title", async () => {
    const { sent } = server();
    await show(<PollScreen pollId="abc" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-menu")));
    await act(() => fireEvent.press(screen.getByText("編集する")));
    await act(() => fireEvent.changeText(screen.getByTestId("poll-edit-title"), "打ち上げ！"));
    await act(() => fireEvent.press(screen.getByTestId("poll-edit-slot-1")));
    await act(() => fireEvent.press(screen.getByTestId("poll-edit-save")));
    expect(sent).toEqual([
      {
        method: "updatePoll",
        request: expect.objectContaining({
          pollId: "poll-1",
          title: "打ち上げ！",
          removeSlotIds: ["s2"],
          addSlots: [],
          clearDeadline: true,
        }),
      },
    ]);
  });

  it("invites a friend not in it yet, and takes someone out after asking", async () => {
    const { sent } = server();
    await show(<PollScreen pollId="abc" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-menu")));
    await act(() => fireEvent.press(screen.getByText("ともだちをさそう")));
    await act(async () => fireEvent.press(await screen.findByTestId("poll-invite-aoi")));
    await act(() => fireEvent.press(screen.getByTestId("poll-invite-confirm")));
    expect(sent).toEqual([
      { method: "inviteToPoll", request: { pollId: "poll-1", userIds: ["aoi"] } },
    ]);
    expect(said).toHaveBeenLastCalledWith("1人をさそったよ！");

    await act(() => fireEvent.press(screen.getByTestId("poll-remove-yui")));
    await confirmAlert();
    expect(sent.at(-1)).toEqual({
      method: "removePollParticipant",
      request: { pollId: "poll-1", userId: "yui" },
    });
  });

  it("does nothing with a decision whose account was switched away meanwhile", async () => {
    const { sent, service } = server();
    service.finalizePoll = async (request: never) => {
      sent.push({ method: "finalizePoll", request });
      signIn("another-account");
      return { poll: POLL, plan: { id: "plan-9" } };
    };
    await show(<PollScreen pollId="abc" />);
    await act(async () => fireEvent.press(await screen.findByTestId("poll-finalize-open")));
    await act(() => fireEvent.press(screen.getByTestId("poll-finalize-confirm")));
    expect(sent).toHaveLength(1);
    expect(router.push).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });
});
