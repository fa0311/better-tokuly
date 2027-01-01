import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, fromDate, geo, plans } from "@tokuly/api";
import { addDays, combine, planStartRange, todayYmd } from "@tokuly/core/plans";
import { lightFormat } from "date-fns";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import type { ReactNode } from "react";
import { Keyboard, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { files } from "#/testing/files";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PlanNewScreen } from "../plan-new-screen";
import { PlanScreen } from "../plan-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useLocalSearchParams: () => ({}),
  useFocusEffect: () => undefined,
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
    dismissTo: jest.fn(),
  },
  Stack: {
    Screen: ({ options }: { options?: { headerRight?: () => ReactNode } }) =>
      options?.headerRight?.() ?? null,
  },
}));
jest.mock("@react-native-community/datetimepicker", () => {
  return require("../../../components/datetimepicker.mock");
});
jest.mock("@expo/ui/jetpack-compose", () => require("../../../components/compose-picker.mock"));
jest.mock("../../../components/picker-sheet", () =>
  require("../../../components/picker-sheet.mock"),
);
// The map is the device's.
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return { Map: Stub, Camera: () => null, Marker: Stub };
});

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };

const PLAN = create(plans.PlanSchema, {
  id: "p1",
  title: "放課後カラオケ",
  emoji: "🎤",
  status: plans.PlanStatus.ACTIVE,
  // 18:00 on Christmas Eve in Tokyo.
  time: {
    start: { case: "startAt", value: fromDate(new Date("2026-12-24T09:00:00Z")) },
    timeZone: "Asia/Tokyo",
  },
  place: { name: "駅前カラオケ", address: "渋谷1-2-3", location: { lat: 35.66, lng: 139.7 } },
  remindDayBefore: true,
  remindMinutesBefore: 60,
  myRole: plans.PlanRole.GUEST,
  myRsvp: plans.Rsvp.INVITED,
  guestsCanInvite: true,
  counts: { going: 1, invited: 1 },
  participants: [
    { user: YUI, role: plans.PlanRole.HOST, rsvp: plans.Rsvp.GOING, comment: "たのしみ！" },
    { user: ME, role: plans.PlanRole.GUEST, rsvp: plans.Rsvp.INVITED },
  ],
});

/** The API of the account in use: the plan, the friends, and every request it was sent. */
function signIn() {
  const sent: { method: string; request: unknown }[] = [];
  const service = {
    getPlan: async () => ({ plan: PLAN }),
    listPlanTrips: async () => ({ trips: [] as geo.Trip[] }),
    listActiveTrips: async () => ({ trips: [] }),
    startTrip: async (request: unknown) => {
      sent.push({ method: "startTrip", request });
      return {};
    },
    listFriends: async () => ({ friends: [{ user: YUI }, { user: AOI }] }),
    respondToPlan: async (request: { rsvp: plans.Rsvp }) => {
      sent.push({ method: "respondToPlan", request });
      return { plan: { ...PLAN, myRsvp: request.rsvp }, rsvp: request.rsvp };
    },
    leavePlan: async (request: { planId: string }) => {
      sent.push({ method: "leavePlan", request });
      return { plan: PLAN };
    },
    inviteToPlan: async (request: { planId: string; userIds: string[] }) => {
      sent.push({ method: "inviteToPlan", request });
      return { plan: PLAN, invitedCount: request.userIds.length };
    },
    createReport: async (request: unknown) => {
      sent.push({ method: "createReport", request });
      return {};
    },
    recordShare: async () => ({ url: "https://tokuly.example/plans/p1" }),
    createPlan: async (request: unknown) => {
      sent.push({ method: "createPlan", request });
      return { plan: create(plans.PlanSchema, { id: "p2", title: "new" }) };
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
  return { sent, service };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(router.canGoBack).mockReturnValue(true);
});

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

async function withPlatform<T>(os: string, action: () => Promise<T>) {
  const original = Object.getOwnPropertyDescriptor(Platform, "OS");
  Object.defineProperty(Platform, "OS", { configurable: true, value: os });
  try {
    return await action();
  } finally {
    if (original) Object.defineProperty(Platform, "OS", original);
  }
}

async function chooseDay(day: string) {
  const picker = screen.getByTestId("plan-date-picker");
  const selected = combine(day, "12:00", "Asia/Tokyo");
  if (!selected) throw new Error(`Invalid plan day: ${day}`);
  await act(() => picker.props.onValueChange({}, selected));
  await act(() => fireEvent.press(screen.getByTestId("plan-picker-confirm")));
}

async function chooseTime(day: string, time: string) {
  const picker = screen.getByTestId("plan-time-picker");
  const selected = combine(day, time, "Asia/Tokyo");
  if (!selected) throw new Error(`Invalid plan time: ${day} ${time}`);
  await act(() => picker.props.onValueChange({}, selected));
  await act(() => fireEvent.press(screen.getByTestId("plan-picker-confirm")));
}

describe("PlanScreen", () => {
  it("shows when and where on the account's clock, and sends the answer as the account", async () => {
    const { sent } = signIn();
    await show(<PlanScreen planId="p1" />);
    // With its year in front from the next year on.
    expect(await screen.findByTestId("plan-time")).toHaveTextContent(/12月24日\(木\) 18:00〜$/);
    expect(screen.getByTestId("plan-reminders")).toHaveTextContent(
      "前の日にお知らせ · 60分前にお知らせ",
    );
    expect(screen.getByText("「たのしみ！」")).toBeOnTheScreen();
    expect(screen.getByText("行く？ 返事してね！")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("plan-rsvp-going")));
    expect(sent).toEqual([
      {
        method: "respondToPlan",
        request: { planId: "p1", rsvp: plans.Rsvp.GOING, comment: "" },
      },
    ]);
    expect(await screen.findByText("あなたの返事")).toBeOnTheScreen();
  });

  it("leads back to the poll it came from", async () => {
    const { service } = signIn();
    service.getPlan = async () => ({ plan: { ...PLAN, pollId: "abc" } });
    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("plan-from-poll")));
    expect(router.push).toHaveBeenCalledWith("/plans/polls/abc");
  });

  it("has the button that saves the comment from the start, pressable once it says something new", async () => {
    const { sent, service } = signIn();
    service.getPlan = async () => ({ plan: { ...PLAN, myRsvp: plans.Rsvp.GOING } });
    await show(<PlanScreen planId="p1" />);
    const save = await screen.findByTestId("plan-rsvp-save-comment");
    expect(save).toBeDisabled();
    await act(() => fireEvent.changeText(screen.getByTestId("plan-rsvp-comment"), "おくれる"));
    await act(() => fireEvent.press(screen.getByTestId("plan-rsvp-save-comment")));
    expect(sent.at(-1)).toMatchObject({
      method: "respondToPlan",
      request: { rsvp: plans.Rsvp.GOING, comment: "おくれる" },
    });
  });

  it("has the words that go with an answer before there is one, and sends them with it", async () => {
    const { sent, service } = signIn();
    service.getPlan = async () => ({ plan: { ...PLAN, myRsvp: plans.Rsvp.INVITED } });
    await show(<PlanScreen planId="p1" />);
    const words = await screen.findByTestId("plan-rsvp-comment");
    await act(() => fireEvent.changeText(words, "おくれる"));
    expect(screen.getByTestId("plan-rsvp-save-comment")).toBeDisabled();
    await act(() => fireEvent.press(screen.getByTestId("plan-rsvp-going")));
    expect(sent.at(-1)).toMatchObject({
      method: "respondToPlan",
      request: { rsvp: plans.Rsvp.GOING, comment: "おくれる" },
    });
  });

  it("starts the way to it, for the friends in it", async () => {
    const { sent, service } = signIn();
    let answer = (_: { trips: [] }) => {};
    service.listActiveTrips = () =>
      new Promise((resolve) => {
        answer = resolve;
      });
    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("action-wayThere")));
    expect(await screen.findByTestId("trip-sheet")).toHaveTextContent(/駅前カラオケ/);
    expect(screen.getByTestId("trip-lead")).toHaveTextContent(/この予定にいるともだち/);
    // It waits, turning, until it is known whether I am on my way there already.
    expect(screen.getByTestId("trip-start")).toBeBusy();
    await act(async () => answer({ trips: [] }));
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeEnabled());
    await act(async () => fireEvent.press(screen.getByTestId("trip-start")));
    await waitFor(() =>
      expect(sent).toMatchObject([
        {
          method: "startTrip",
          request: {
            destination: { target: { case: "planId", value: "p1" }, name: "駅前カラオケ" },
          },
        },
      ]),
    );
  });

  it("says who is on their way, and leads to them on the map", async () => {
    const { service } = signIn();
    service.listPlanTrips = async () => ({
      trips: [
        create(geo.TripSchema, {
          id: "t1",
          user: YUI,
          status: geo.TripStatus.ACTIVE,
          eta: fromDate(new Date(Date.now() + 8 * 60_000)),
        }),
      ],
    });
    await show(<PlanScreen planId="p1" />);
    const chip = await screen.findByTestId("on-the-way");
    expect(chip).toHaveTextContent(/あと8分/);
    await act(async () => fireEvent.press(chip));
    expect(router.push).toHaveBeenLastCalledWith("/map?friend=yui");
  });

  it("returns to the plans list after leaving a plan, as the web", async () => {
    const { sent } = signIn();
    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("plan-menu")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-leave")));
    await answerNextConfirm(true);

    expect(await screen.findByTestId("plan-screen")).toBeOnTheScreen();
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/plans"));
    expect(router.back).not.toHaveBeenCalled();
    expect(sent).toContainEqual({ method: "leavePlan", request: { planId: "p1" } });
  });

  it("hands the plan to the share sheet as a calendar file", async () => {
    signIn();
    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("plan-menu")));
    expect(screen.queryByTestId("sheet-web")).toBeNull();
    await act(async () => fireEvent.press(screen.getByTestId("sheet-calendar")));

    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalled());
    const [uri, options] = jest.mocked(Sharing.shareAsync).mock.calls[0] ?? [];
    expect(options).toMatchObject({ mimeType: "text/calendar" });
    const text = [...files.entries()].find(([path]) => uri?.endsWith(path))?.[1] ?? "";
    expect(text).toContain("DTSTART:20261224T090000Z");
    expect(text).toContain("SUMMARY:🎤 放課後カラオケ");
    expect(text).toContain("UID:plan-p1@tokuly");
  });

  it("sends the plan to a chat and reports it", async () => {
    const { sent } = signIn();
    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("action-share")));
    await act(async () => fireEvent.press(await screen.findByTestId("sheet-chat")));
    expect(router.push).toHaveBeenCalledWith(
      expect.stringMatching(/^\/share-chat\?url=.*%2Fplans%2Fp1&title=/),
    );

    await act(async () => fireEvent.press(screen.getByTestId("plan-menu")));
    await act(async () => fireEvent.press(screen.getByTestId("sheet-report")));
    await act(async () => fireEvent.press(await screen.findByTestId("report-SPAM")));
    await act(async () => fireEvent.press(screen.getByTestId("report-send")));
    await waitFor(() =>
      expect(sent).toContainEqual({
        method: "createReport",
        request: expect.objectContaining({ subject: { type: common.SubjectType.PLAN, id: "p1" } }),
      }),
    );
  });

  it("keeps the selected friends in the picker when an invitation fails", async () => {
    signIn();
    const service = jest.mocked(api)().service(plans.PlanService) as unknown as {
      inviteToPlan(request: unknown): Promise<never>;
    };
    service.inviteToPlan = async () => {
      throw new Error("network failed");
    };

    await show(<PlanScreen planId="p1" />);
    await act(async () => fireEvent.press(await screen.findByTestId("plan-invite")));
    expect(await screen.findByTestId("plan-friend-confirm")).toBeDisabled();
    await act(async () => fireEvent.press(await screen.findByTestId("plan-friend-aoi")));
    await act(() => fireEvent.press(screen.getByTestId("plan-friend-confirm")));

    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("plan-friend-aoi").props.accessibilityState).toMatchObject({
      checked: true,
    });
  });
});

describe("PlanNewScreen", () => {
  it("starts with the friend it was opened for and creates the plan on the account's clock", async () => {
    const { sent } = signIn();
    await show(<PlanNewScreen start={{ inviteeIds: ["yui"], ofCommunity: false }} />);
    expect(await screen.findByText("ゆい")).toBeOnTheScreen();

    // Nothing is sent before the plan has a name.
    await act(() => fireEvent.press(screen.getByTestId("plan-create")));
    expect(screen.getByText("タイトルを書いてね")).toBeOnTheScreen();
    expect(sent).toEqual([]);

    await firstChange(() => fireEvent.changeText(screen.getByTestId("plan-form-title"), "映画"));
    await act(() => fireEvent.press(screen.getByTestId("plan-when-time")));
    const day = addDays(todayYmd("Asia/Tokyo"), 1);
    await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
    await chooseDay(day);
    await act(() => fireEvent.press(screen.getByTestId("plan-form-time")));
    await chooseTime(day, "19:30");
    await act(() => fireEvent.press(screen.getByTestId("plan-create")));

    expect(sent).toHaveLength(1);
    const request = sent[0]?.request as plans.CreatePlanRequest;
    expect(request.title).toBe("映画");
    expect(request.inviteeIds).toEqual(["yui"]);
    expect(request.time?.timeZone).toBe("Asia/Tokyo");
    // 19:30 in Tokyo is 10:30 UTC.
    const start = request.time?.start;
    expect(
      start?.case === "startAt" && new Date(Number(start.value.seconds) * 1000).toISOString(),
    ).toMatch(/T10:30:00\.000Z$/);
    expect(router.replace).toHaveBeenCalledWith("/plans/p2");
  });

  it("asks along whoever it was started with among more friends than one page holds", async () => {
    signIn();
    const service = jest.mocked(api)().service(plans.PlanService) as unknown as Record<
      string,
      unknown
    >;
    service.listFriends = async ({ page }: { page: { cursor: string } }) =>
      page.cursor ? { friends: [{ user: YUI }] } : { friends: [], page: { nextCursor: "2" } };
    await show(<PlanNewScreen start={{ inviteeIds: ["yui"], ofCommunity: false }} />);
    expect(await screen.findByText("ゆい")).toBeOnTheScreen();
  });

  it("ends a night out after midnight on the next day", async () => {
    const { sent } = signIn();
    await show(<PlanNewScreen start={{ inviteeIds: [], ofCommunity: false }} />);
    await act(() => fireEvent.changeText(screen.getByTestId("plan-form-title"), "カウントダウン"));
    await act(() => fireEvent.press(screen.getByTestId("plan-when-time")));
    const day = addDays(todayYmd("Asia/Tokyo"), 1);
    await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
    await chooseDay(day);
    await act(() => fireEvent.press(screen.getByTestId("plan-form-time")));
    await chooseTime(day, "22:00");
    await act(() => fireEvent(screen.getByTestId("plan-form-has-end"), "valueChange", true));
    await act(() => fireEvent.press(screen.getByTestId("plan-form-end-time")));
    await chooseTime(day, "01:30");
    await act(() => fireEvent.press(screen.getByTestId("plan-create")));

    const time = (sent[0]?.request as plans.CreatePlanRequest | undefined)?.time;
    const at = (part: plans.PlanTime["start"] | plans.PlanTime["end"] | undefined) =>
      part?.case === "startAt" || part?.case === "endAt" ? Number(part.value.seconds) : 0;
    expect(at(time?.end) - at(time?.start)).toBe(3.5 * 3600);
  });

  it("passes the account's day bounds and timezone to the native picker", async () => {
    signIn();
    const zone = "Asia/Tokyo";
    const today = todayYmd(zone);
    const { min } = planStartRange(today);
    const day = addDays(today, 1);

    await show(<PlanNewScreen start={{ inviteeIds: [], ofCommunity: false }} />);
    await act(() => fireEvent.press(screen.getByTestId("plan-when-date")));
    await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
    const startPicker = screen.getByTestId("plan-date-picker");
    expect(JSON.parse(startPicker.props.accessibilityLabel)).toEqual({
      timeZoneName: zone,
      minimumDate: combine(min, "00:00", zone)?.toISOString(),
      minuteInterval: 5,
    });
    await chooseDay(day);

    await act(() => fireEvent(screen.getByTestId("plan-form-has-end"), "valueChange", true));
    await act(() => fireEvent.press(screen.getByTestId("plan-form-end-date")));
    const endPicker = screen.getByTestId("plan-date-picker");
    expect(JSON.parse(endPicker.props.accessibilityLabel)).toEqual({
      timeZoneName: zone,
      minimumDate: combine(day, "00:00", zone)?.toISOString(),
      maximumDate: combine(addDays(day, 31), "23:59", zone)?.toISOString(),
      minuteInterval: 5,
    });
  });

  it("opens Android's date dialog with the same account-calendar bounds", async () => {
    const zone = "Asia/Tokyo";
    const today = todayYmd(zone);
    const { min } = planStartRange(today);
    const keyboardAway = jest.spyOn(Keyboard, "dismiss");

    await withPlatform("android", async () => {
      signIn();
      await show(<PlanNewScreen start={{ inviteeIds: [], ofCommunity: false }} />);
      await act(() => fireEvent.press(screen.getByTestId("plan-when-date")));
      await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
      const dialog = await screen.findByTestId("compose-date-dialog");
      // Or the dialog gives the focus back to the field, and the keyboard covers the form.
      expect(keyboardAway).toHaveBeenCalled();
      expect(lightFormat(dialog.props.selectableDates.start, "yyyy-MM-dd")).toBe(min);
      expect(dialog.props.selectableDates.end).toBeUndefined();
    });
  });

  it("confirms the iOS picker's displayed day even when it is not changed", async () => {
    const { sent } = signIn();
    const today = todayYmd("Asia/Tokyo");

    await withPlatform("ios", async () => {
      await show(<PlanNewScreen start={{ inviteeIds: [], ofCommunity: false }} />);
      await act(() => fireEvent.changeText(screen.getByTestId("plan-form-title"), "きょうの予定"));
      await act(() => fireEvent.press(screen.getByTestId("plan-when-date")));
      await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
      await act(() => fireEvent.press(screen.getByTestId("plan-picker-confirm")));
      await act(() => fireEvent.press(screen.getByTestId("plan-create")));

      await waitFor(() => expect(sent).toHaveLength(1));
      const request = sent[0]?.request as plans.CreatePlanRequest;
      expect(request.time?.start).toEqual({ case: "startDate", value: today });
    });
  });

  it("uses Android time mode and handles selected and dismissed dialogs", async () => {
    const zone = "Asia/Tokyo";
    const day = addDays(todayYmd(zone), 1);
    const { sent } = signIn();

    await withPlatform("android", async () => {
      await show(<PlanNewScreen start={{ inviteeIds: [], ofCommunity: false }} />);
      await act(() => fireEvent.changeText(screen.getByTestId("plan-form-title"), "あしたの予定"));
      await act(() => fireEvent.press(screen.getByTestId("plan-when-time")));
      await act(() => fireEvent.press(screen.getByTestId("plan-form-date")));
      const days = await screen.findByTestId("compose-date-dialog");
      await act(() => days.props.onDateSelected(new Date(`${day}T00:00:00Z`)));
      expect(screen.queryByTestId("compose-date-dialog")).toBeNull();

      await act(() => fireEvent.press(screen.getByTestId("plan-form-time")));
      const dismissed = await screen.findByTestId("compose-time-dialog");
      await act(() => dismissed.props.onDismissRequest());
      expect(screen.queryByTestId("compose-time-dialog")).toBeNull();

      await act(() => fireEvent.press(screen.getByTestId("plan-form-time")));
      const times = await screen.findByTestId("compose-time-dialog");
      const pickedTime = combine(day, "19:30", zone);
      if (!pickedTime) throw new Error("No such time");
      // The dialog's clock is the device's, whatever its day.
      await act(() => times.props.onDateSelected(new Date(2001, 0, 2, 19, 30)));
      await act(() => fireEvent.press(screen.getByTestId("plan-create")));

      await waitFor(() => expect(sent).toHaveLength(1));
      const request = sent[0]?.request as plans.CreatePlanRequest;
      const start = request.time?.start;
      expect(start?.case).toBe("startAt");
      if (start?.case === "startAt") {
        expect(new Date(Number(start.value.seconds) * 1000).toISOString()).toBe(
          pickedTime.toISOString(),
        );
      }
      expect(request.time?.timeZone).toBe(zone);
    });
  });
});
