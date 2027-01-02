import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, community, create, fromDate, plans } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CommunityPlansScreen } from "#/features/community/plans-screen";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { asksToLeave, firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PlanEditScreen } from "../plan-edit-screen";
import { PlanNewScreen } from "../plan-new-screen";
import { PlanScreen } from "../plan-screen";

jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return { Map: Stub, Camera: () => null, Marker: Stub };
});
jest.mock("@react-native-community/datetimepicker", () =>
  require("../../../components/datetimepicker.mock"),
);
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual("#/features/session/account"),
  currentAccount: jest.fn(),
  isActive: jest.fn(),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" }, timeZone: "Asia/Tokyo" }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  Stack: jest.requireActual("#/testing/header").Stack,
  useLocalSearchParams: () => ({}),
  useFocusEffect: () => undefined,
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    dismissTo: jest.fn(),
    canGoBack: jest.fn(() => true),
  },
}));

const club = create(community.CommunitySchema, {
  id: "c1",
  handle: "tennis",
  name: "テニス部",
  viewer: {
    status: community.MembershipStatus.MEMBER,
    permissions: [community.Permission.CREATE_EVENT],
  },
});
const facts = {
  id: "e1",
  title: "朝練",
  status: plans.PlanStatus.ACTIVE,
  community: { id: "c1", handle: "tennis", name: "テニス部" },
  time: {
    start: {
      case: "startAt",
      value: fromDate(new Date((Math.floor(Date.now() / 60_000) + 1440) * 60_000)),
    },
    timeZone: "Asia/Tokyo",
  },
  place: { name: "テニスコート" },
  capacity: 8,
  placesLeft: 5,
  counts: { going: 3 },
  currency: "JPY",
  myRights: { answer: true, seePeople: true },
} as const;
const practice = create(plans.PlanSchema, facts);

/** The same plan, run by the caller. */
const mine = create(plans.PlanSchema, {
  ...facts,
  place: { name: "テニスコート", placeId: "p1", location: { lat: 35, lng: 139 } },
  myRights: { run: true, cancel: true, delete: true, answer: true, seePeople: true },
});

/** One account's community and plan services; every write is listed. */
function plansOf(plan = practice, methods: Record<string, unknown> = {}) {
  const written: { name: string; request: unknown }[] = [];
  const client = {
    service: () => ({
      getCommunity: async () => ({ community: club }),
      listMembers: async () => ({ members: [] }),
      listFriends: async () => ({ friends: [] }),
      listCommunityPlans: async () => ({ plans: [practice] }),
      getPlan: async () => ({ plan }),
      batchGetEngagement: async () => ({ engagements: [] }),
      listPlanParticipants: async () => ({
        participants: [
          {
            user: { id: "u1", handle: "aoi", displayName: "あおい" },
            rsvp: plans.Rsvp.GOING,
            waitlistPosition: 0,
            comment: "",
          },
        ],
      }),
      createPlan: async (request: unknown) => {
        written.push({ name: "create", request });
        return { plan: create(plans.PlanSchema, { ...facts, id: "e9" }) };
      },
      respondToPlan: async (request: { rsvp: plans.Rsvp }) => {
        written.push({ name: "respond", request });
        return {
          plan: create(plans.PlanSchema, { ...facts, myRsvp: request.rsvp }),
          rsvp: request.rsvp,
        };
      },
      ...methods,
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const OF_CLUB = { inviteeIds: [], community: "tennis", ofCommunity: true };

afterEach(() => jest.clearAllMocks());

describe("a community's plans", () => {
  it("lists the coming ones, and offers making one to whoever may", async () => {
    plansOf();
    await show(<CommunityPlansScreen handle="tennis" />);
    expect(await screen.findByText("朝練")).toBeTruthy();
    expect(screen.getByText("のこり5人")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("community-plan-new"));
    expect(router.push).toHaveBeenCalledWith("/plans/new?community=tennis&circle=community");
  });

  it("makes one for the community and opens it; for friends instead, it has nobody's community", async () => {
    const written = plansOf();
    await show(<PlanNewScreen start={OF_CLUB} />);
    await fireEvent.changeText(await screen.findByTestId("plan-form-title"), "勉強会");
    await fireEvent.changeText(screen.getByTestId("plan-form-place"), "図書室");
    await fireEvent.changeText(screen.getByTestId("plan-form-capacity"), "12");
    // Friends are asked one by one; a community is there already.
    expect(screen.queryByTestId("plan-friend-open")).toBeNull();
    await fireEvent.press(screen.getByTestId("plan-create"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]?.request).toMatchObject({
      communityId: "c1",
      title: "勉強会",
      // Tomorrow at 18:00 unless changed.
      time: { start: { case: "startAt" } },
      place: { name: "図書室" },
      capacity: 12,
      online: false,
    });
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/plans/e9"));
    await fireEvent.press(screen.getByTestId("plan-circle-friends"));
    expect(await screen.findByTestId("plan-friend-open")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("plan-create"));
    await waitFor(() => expect(written).toHaveLength(2));
    expect(written[1]?.request).not.toMatchObject({ communityId: "c1" });
  });

  it("asks who is no member to join first, in the place of the answers", async () => {
    plansOf();
    const { viewer } = club;
    club.viewer = undefined;
    await show(<PlanScreen planId="e1" />);
    expect(await screen.findByTestId("plan-join-community")).toBeTruthy();
    expect(screen.queryByTestId("plan-rsvp-going")).toBeNull();
    expect(screen.queryByTestId("plan-split")).toBeNull();
    club.viewer = viewer;
  });

  it("takes each of the four answers, and shows who is going", async () => {
    const written = plansOf();
    await show(<PlanScreen planId="e1" />);
    expect(await screen.findByText("テニスコート")).toBeTruthy();
    expect(await screen.findByText("あおい")).toBeTruthy();
    for (const [key, rsvp] of [
      ["going", plans.Rsvp.GOING],
      ["maybe", plans.Rsvp.MAYBE],
      ["declined", plans.Rsvp.DECLINED],
      ["interested", plans.Rsvp.INTERESTED],
    ] as const) {
      await waitFor(() => expect(screen.getByTestId(`plan-rsvp-${key}`)).toBeEnabled());
      await fireEvent.press(screen.getByTestId(`plan-rsvp-${key}`));
      await waitFor(() =>
        expect(written.at(-1)).toEqual({
          name: "respond",
          request: { planId: "e1", rsvp, comment: "" },
        }),
      );
    }
  });

  it("changes it: only what was typed is sent", async () => {
    const updatePlan = jest.fn(async () => ({ plan: mine }));
    plansOf(mine, { updatePlan });
    await show(<PlanEditScreen planId="e1" />);
    const first = await screen.findByTestId("plan-form-title");
    await firstChange(() => fireEvent.changeText(first, "夕練"));
    await fireEvent.press(screen.getByTestId("plan-save"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    const [sent] = updatePlan.mock.calls[0] as unknown as [Record<string, unknown>];
    expect(sent).toMatchObject({ planId: "e1", title: "夕練" });
    for (const same of ["description", "time", "place", "online", "capacity", "coverAssetId"])
      expect(sent[same]).toBeUndefined();
  });

  it("stays open with what was typed while it was being saved, and sends only that the next time", async () => {
    const answers: (() => void)[] = [];
    const updatePlan = jest.fn(
      (_: unknown) => new Promise((resolve) => void answers.push(() => resolve({ plan: mine }))),
    );
    plansOf(mine, { updatePlan });
    await show(<PlanEditScreen planId="e1" />);
    const title = await screen.findByTestId("plan-form-title");
    await fireEvent.changeText(title, "夕練");
    await fireEvent.press(screen.getByTestId("plan-save"));
    await waitFor(() => expect(answers).toHaveLength(1));
    await fireEvent.changeText(screen.getByTestId("plan-form-description"), "ラケットも");
    await act(async () => answers[0]!());
    await waitFor(() => expect(screen.getByTestId("plan-save")).toBeEnabled());
    expect(router.back).not.toHaveBeenCalled();
    expect(asksToLeave()).toBe(true);
    await fireEvent.press(screen.getByTestId("plan-save"));
    await waitFor(() => expect(answers).toHaveLength(2));
    expect(updatePlan.mock.lastCall?.[0]).toEqual({ planId: "e1", description: "ラケットも" });
    await act(async () => answers[1]!());
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });

  it("keeps what is typed beside an answer while that is on its way", async () => {
    let answer = () => {};
    const going = create(plans.PlanSchema, { ...facts, myRsvp: plans.Rsvp.GOING });
    const respondToPlan = jest.fn(
      (_: unknown) =>
        new Promise((resolve) => {
          answer = () => resolve({ plan: going, rsvp: plans.Rsvp.GOING });
        }),
    );
    plansOf(going, { respondToPlan });
    await show(<PlanScreen planId="e1" />);
    const comment = await screen.findByTestId("plan-rsvp-comment");
    await fireEvent.changeText(comment, "いくよ");
    await fireEvent.press(screen.getByTestId("plan-rsvp-save-comment"));
    await waitFor(() => expect(respondToPlan).toHaveBeenCalled());
    await fireEvent.changeText(comment, "いくよ、おくれるかも");
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("plan-rsvp-comment")).toHaveDisplayValue("いくよ、おくれるかも");
  });

  it("calls it off with its reason, and removes it once that is confirmed", async () => {
    const cancelPlan = jest.fn(async () => ({
      plan: create(plans.PlanSchema, {
        ...facts,
        status: plans.PlanStatus.CANCELLED,
        myRights: { run: true, delete: true, seePeople: true },
      }),
    }));
    const deletePlan = jest.fn(async () => ({}));
    plansOf(mine, { cancelPlan, deletePlan });
    await show(<PlanScreen planId="e1" />);
    await fireEvent.press(await screen.findByTestId("plan-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-cancel"));
    await fireEvent.changeText(await screen.findByTestId("plan-cancel-reason"), "雨");
    await fireEvent.press(screen.getByTestId("plan-cancel-ok"));
    await waitFor(() => expect(cancelPlan).toHaveBeenCalledWith({ planId: "e1", reason: "雨" }));
    expect(await screen.findByText("中止")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("plan-menu"));
    expect(screen.queryByTestId("sheet-edit")).toBeNull();
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    await answerNextConfirm(true);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/g/tennis/events"));
    expect(deletePlan).toHaveBeenCalledTimes(1);
  });

  it("checks in with the code on show, and says at the field when it is wrong", async () => {
    const now = create(plans.PlanSchema, {
      ...facts,
      time: {
        start: { case: "startAt", value: fromDate(new Date(Date.now() - 60_000)) },
        timeZone: "Asia/Tokyo",
      },
      myRsvp: plans.Rsvp.GOING,
    });
    const checkIn = jest
      .fn()
      .mockRejectedValueOnce(
        new ConnectError("", Code.InvalidArgument, { "x-tokuly-error": "CODE_INVALID" }),
      )
      .mockResolvedValue({ plan: { ...now, myCheckedInAt: fromDate(new Date()) } });
    plansOf(now, { checkIn });
    await show(<PlanScreen planId="e1" />);
    await fireEvent.changeText(await screen.findByTestId("check-in-code"), "12a3456");
    await fireEvent.press(screen.getByTestId("check-in-send"));
    expect(await screen.findByText(/^コードがちがうみたい/)).toBeOnTheScreen();
    expect(checkIn).toHaveBeenCalledWith({ planId: "e1", code: "123456" });
    await fireEvent.changeText(screen.getByTestId("check-in-code"), "654321");
    await fireEvent.press(screen.getByTestId("check-in-send"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("チェックインしたよ！たのしんでね"));
    // The card stays, so that what is under it does, and takes no second code.
    expect(screen.getByTestId("check-in-code")).toHaveProp("editable", false);
    expect(screen.getByTestId("check-in-send")).toBeDisabled();
  });

  it("keeps the check-in's place before the answer that opens it", async () => {
    plansOf(
      create(plans.PlanSchema, {
        ...facts,
        time: {
          start: { case: "startAt", value: fromDate(new Date(Date.now() - 60_000)) },
          timeZone: "Asia/Tokyo",
        },
      }),
    );
    await show(<PlanScreen planId="e1" />);
    expect(await screen.findByTestId("check-in-code")).toHaveProp("editable", false);
    expect(screen.getByText(/^「行く！」と答えたら/)).toBeOnTheScreen();
  });
});
