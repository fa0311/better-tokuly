import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, engagement, feed } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ActivityScreen } from "../activity/activity-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const activity = (id: string, summary: string) =>
  create(feed.ActivitySchema, {
    id,
    summary,
    kind: "note.posted",
    kindLabel: "ノート",
    audience: feed.ActivityAudience.FRIENDS,
    occurredAt: timestampFromMs(Date.now()),
    actor: { id: "aoi", handle: "aoi", displayName: "あおい" },
  });

/** The friends' log and the viewer's reports. */
function serve() {
  const client = {
    service: () => ({
      listFriendsActivity: async () => ({
        cards: [
          create(feed.ActivityCardSchema, {
            type: feed.ActivityCardType.BUMP,
            count: 3,
            activity: activity("f1", "りんとバンプしました"),
          }),
        ],
        page: { nextCursor: "" },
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
    await fireEvent.press(screen.getByTestId("activity-tab-reports"));
    expect(await screen.findByTestId("report-r1")).toHaveTextContent(/対応済み/);
    expect(screen.getByTestId("report-r1")).toHaveTextContent(/あやしいノート/);
  });
});
