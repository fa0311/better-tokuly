import type { MessageInitShape } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { common, create, engagement, feed } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ActivityScreen } from "../activity/activity-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const activity = (
  id: string,
  summary: string,
  rest: Partial<
    Pick<
      MessageInitShape<typeof feed.ActivitySchema>,
      "withUsers" | "subject" | "dataJson" | "imageUrl" | "path"
    >
  > = {},
) =>
  create(feed.ActivitySchema, {
    id,
    summary,
    kind: "note.posted",
    kindLabel: "ノート",
    audience: feed.ActivityAudience.FRIENDS,
    occurredAt: timestampFromMs(Date.now()),
    actor: { id: "aoi", handle: "aoi", displayName: "あおい" },
    ...rest,
  });

/** The friends' log and the viewer's reports. `until`: what the log waits for. */
function serve(until?: Promise<unknown>) {
  const client = {
    service: () => ({
      listFriendsActivity: async () => ({
        cards: (await until) ?? [
          create(feed.ActivityCardSchema, {
            type: feed.ActivityCardType.BUMP,
            count: 3,
            activity: activity("f1", "りんとバンプしました", {
              withUsers: [{ id: "rin", handle: "rin", displayName: "りん" }],
            }),
          }),
          create(feed.ActivityCardSchema, {
            type: feed.ActivityCardType.VIDEO,
            count: 2,
            activity: activity("v1", "動画を公開したよ", {
              subject: { type: common.SubjectType.VIDEO, id: "v1" },
              dataJson: '{"title":"うみの動画"}',
              imageUrl: "/media/v1.jpg",
              path: "/watch/v1",
            }),
            more: [activity("v0", "まえの動画", { imageUrl: "/media/v0.jpg" })],
          }),
        ],
        page: { nextCursor: "" },
      }),
      batchGetEngagement: async () => ({
        engagements: [
          {
            subject: { type: common.SubjectType.VIDEO, id: "v1" },
            requestedId: "v1",
            interactionsEnabled: true,
          },
        ],
      }),
      listMyReports: async () => ({
        reports: [
          create(engagement.ReportSchema, {
            id: "r1",
            status: engagement.ReportStatus.ACTION_TAKEN,
            category: engagement.ReportCategory.SPAM,
            subject: { type: common.SubjectType.NOTE, id: "n1" },
            subjectTitle: "あやしいノート",
          }),
        ],
        page: { nextCursor: "" },
      }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ActivityScreen tab="friends" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the log of others and the reports", () => {
  afterEach(() => jest.clearAllMocks());

  it("shows what friends have been doing, and the viewer's reports", async () => {
    serve();
    await show();
    expect(await screen.findByTestId("activity-card-f1")).toHaveTextContent(/ほか2件/);
    expect(screen.getByTestId("activity-with-f1")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("activity-tab-reports"));
    expect(await screen.findByTestId("report-r1")).toHaveTextContent(/対応済み/);
    expect(screen.getByTestId("report-r1")).toHaveTextContent(/あやしいノート/);
  });

  it("says that this is all under what there is, not while it is read nor where there is nothing", async () => {
    let answer: (cards: unknown[]) => void = () => {};
    serve(new Promise((done) => (answer = done)));
    await show();
    expect(screen.getByTestId("activity-friends")).toBeOnTheScreen();
    expect(screen.queryByText("ここまでで全部だよ！")).toBeNull();
    await act(async () => answer([]));
    expect(await screen.findByTestId("nothing-friendsActivity")).toBeOnTheScreen();
    expect(screen.queryByText("ここまでで全部だよ！")).toBeNull();
    await screen.unmount();
    serve();
    await show();
    expect(await screen.findByText("ここまでで全部だよ！")).toBeOnTheScreen();
  });

  it("shows a video as its picture, with the rest of the burst and what one can do with it, as on the web", async () => {
    serve();
    await show();
    const card = within(await screen.findByTestId("activity-card-v1"));
    expect(card.getByTestId("activity-picture-v1")).toHaveTextContent("うみの動画");
    expect(card.getByTestId("activity-thumb-v0")).toBeOnTheScreen();
    for (const action of ["like", "react", "share", "save"])
      expect(card.getByTestId(`activity-${action}`)).toBeOnTheScreen();
  });
});
