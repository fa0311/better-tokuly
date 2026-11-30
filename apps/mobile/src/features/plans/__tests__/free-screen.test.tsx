import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { FreeScreen } from "../free/free-screen";
import { SetFreeScreen } from "../free/set-free-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => true) },
}));
jest.mock("@react-native-community/datetimepicker", () => {
  return require("../datetimepicker.mock");
});

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const HOUR = 3_600_000;

const status = (user: typeof ME, init: { note?: string } = {}) =>
  create(plans.FreeStatusSchema, {
    id: `s-${user.id}`,
    user,
    window: plans.FreeWindow.NOW,
    startsAt: fromDate(new Date(Date.now() - HOUR)),
    endsAt: fromDate(new Date(Date.now() + 2 * HOUR)),
    freeNow: true,
    ...init,
  });

/** The API of the account in use, with what is free and every request it was sent. */
function signIn(options: { mine?: plans.FreeStatus } = {}) {
  let mine = options.mine;
  const sent: { method: string; request: unknown }[] = [];
  const record =
    <A,>(method: string, answer: (request: never) => A) =>
    async (request: never) => {
      sent.push({ method, request });
      return answer(request);
    };
  const service = {
    listFreeFriends: async () => ({
      statuses: [status(YUI, { note: "カラオケ行きたい" })],
      mine,
      page: { nextCursor: "" },
    }),
    listFreeAnswers: async () => ({ answers: [], page: { nextCursor: "" } }),
    listFreeAlerts: async () => ({ users: [] }),
    listFriends: async () => ({ friends: [{ user: YUI }] }),
    answerFreeStatus: record("answerFreeStatus", () => ({})),
    setFreeStatus: record("setFreeStatus", (request: { note: string }) => ({
      status: status(ME, { note: request.note }),
    })),
    clearFreeStatus: record("clearFreeStatus", () => {
      mine = undefined;
      return {};
    }),
    setFreeAlert: record("setFreeAlert", () => ({})),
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

beforeEach(() => {
  jest.clearAllMocks();
});

describe("FreeScreen", () => {
  it("asks whether the viewer is free and shows who is, ready for an あそぼ！", async () => {
    const { sent } = signIn();
    await show(<FreeScreen />);
    expect(await screen.findByText("今、ひま？")).toBeOnTheScreen();
    expect(screen.getByText("ゆい")).toBeOnTheScreen();
    expect(screen.getByText(/カラオケ行きたい/)).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("free-say")));
    expect(router.push).toHaveBeenCalledWith("/plans/free/set");

    await act(() => fireEvent.press(screen.getByTestId("free-asobo-yui")));
    await waitFor(() =>
      expect(sent).toEqual([
        { method: "answerFreeStatus", request: { userId: "yui", message: "" } },
      ]),
    );
    expect(screen.getByText("送った")).toBeOnTheScreen();
  });

  it("shows the viewer's own status and ends it", async () => {
    const { sent } = signIn({ mine: status(ME, { note: "ひまだよ" }) });
    await show(<FreeScreen />);
    expect(await screen.findByText("ひま中！")).toBeOnTheScreen();
    expect(screen.getByText("「ひまだよ」")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("free-mine-end")));
    await waitFor(() => expect(sent).toEqual([{ method: "clearFreeStatus", request: {} }]));
    expect(await screen.findByText("今、ひま？")).toBeOnTheScreen();
  });
});

describe("SetFreeScreen", () => {
  it("publishes the window that is tapped, with the note, to every friend", async () => {
    const { sent } = signIn();
    await show(<SetFreeScreen />);
    await act(() => fireEvent.changeText(screen.getByTestId("free-set-note"), " カラオケ "));
    await act(() => fireEvent.press(screen.getByTestId("free-set-window-now")));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(sent).toEqual([
      {
        method: "setFreeStatus",
        request: expect.objectContaining({
          window: plans.FreeWindow.NOW,
          note: "カラオケ",
          audience: plans.FreeAudience.FRIENDS,
          chosenUserIds: [],
          area: undefined,
        }),
      },
    ]);
  });

  it("asks for people before showing it only to chosen friends", async () => {
    const { sent } = signIn();
    await show(<SetFreeScreen />);
    await act(() => fireEvent.press(screen.getByTestId("free-set-audience-chosen")));
    expect(screen.getByText("見せるともだちをえらんでね")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("free-set-window-today")));
    expect(sent).toEqual([]);
  });
});
