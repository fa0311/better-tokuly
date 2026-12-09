import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement, feed } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ActivityScreen, type ActivityTab } from "../activity/activity-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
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

/** The viewer's log, the friends' one and the reports; what was sent. */
function serve({ switchFirst = false } = {}) {
  let switched = false;
  const sent: string[] = [];
  let mine = [activity("a1", "ノートを投稿しました"), activity("a2", "バンプしました")];
  const client = {
    service: () => ({
      listMyActivity: async () => ({ activities: mine, page: { nextCursor: "" } }),
      getActivityPreferences: async () => ({ kinds: [] }),
      deleteActivity: async (request: { activityId: string }) => {
        sent.push(`delete ${request.activityId}`);
        if (switchFirst) switched = true;
        else mine = mine.filter((entry) => entry.id !== request.activityId);
        return {};
      },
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
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(tab: ActivityTab = "mine") {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ActivityScreen tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the log", () => {
  afterEach(() => jest.clearAllMocks());

  it("lists the viewer's own entries by day, with who sees them, and deletes one", async () => {
    const sent = serve();
    await show();
    expect(await screen.findByTestId("activity-a1")).toHaveTextContent(/ともだち/);
    expect(screen.getByText("今日")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("activity-delete-a1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(screen.queryByTestId("activity-a1")).toBeNull());
    expect(sent).toEqual(["delete a1"]);
    expect(said).toHaveBeenCalledWith("ログを消したよ");
  });

  it("keeps the entry when the account changed while it was being deleted", async () => {
    const sent = serve({ switchFirst: true });
    await show();
    await fireEvent.press(await screen.findByTestId("activity-delete-a1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual(["delete a1"]));
    expect(screen.getByTestId("activity-a1")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });

  it("shows what friends have been doing, and the viewer's reports", async () => {
    serve();
    await show("friends");
    expect(await screen.findByTestId("activity-card-f1")).toHaveTextContent(/ほか2件/);
    await fireEvent.press(screen.getByTestId("activity-tab-reports"));
    expect(await screen.findByTestId("report-r1")).toHaveTextContent(/対応済み/);
    expect(screen.getByTestId("report-r1")).toHaveTextContent(/あやしいノート/);
  });
});
