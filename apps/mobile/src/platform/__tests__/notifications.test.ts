import * as Notifications from "expo-notifications";
import { dismissEnded, onTakeDownPush, showWhileOpen } from "../notifications";

jest.mock("expo-notifications", () => ({
  getPresentedNotificationsAsync: jest.fn(),
  dismissNotificationAsync: jest.fn(async () => {}),
  setNotificationHandler: jest.fn(),
}));
jest.mock("expo-task-manager", () => ({ defineTask: jest.fn() }));

const SENT = 1_800_000_000;
/** As the system shows one of a push that came while the app was not open. */
const system = (tag: string) => `expo-notifications://foreign_notifications?tag=${tag}&id=0`;

function presented(...shown: { identifier: string; date: number; data?: object }[]) {
  jest.mocked(Notifications.getPresentedNotificationsAsync).mockResolvedValue(
    shown.map(({ identifier, date, data }) => ({
      date,
      request: { identifier, content: { data: data ?? null } },
    })) as never,
  );
}
const dismissed = () =>
  jest.mocked(Notifications.dismissNotificationAsync).mock.calls.map(([identifier]) => identifier);

beforeEach(() => jest.clearAllMocks());

describe("a push that takes a notification down", () => {
  const push = { take_down: "chat-1", sent_at: String(SENT) };

  it("takes down the one it names, whoever put it on the screen", async () => {
    const before = SENT * 1000 - 60_000;
    presented(
      { identifier: system("chat-1"), date: before },
      { identifier: "chat-1", date: before },
      { identifier: system("chat-12"), date: before },
      { identifier: "expo-notifications://foreign_notifications?id=0", date: before },
    );
    await onTakeDownPush(push);
    expect(dismissed()).toEqual([system("chat-1"), "chat-1"]);
  });

  it("leaves a newer one in the same place", async () => {
    presented({ identifier: system("chat-1"), date: SENT * 1000 + 2_000 });
    await onTakeDownPush(push);
    expect(dismissed()).toEqual([]);
  });

  it("does nothing for any other push", async () => {
    presented({ identifier: "chat-1", date: 0 });
    await onTakeDownPush({ call: "ring", tag: "chat-1" });
    expect(dismissed()).toEqual([]);
  });
});

it("takes down what ended when the app is opened", async () => {
  presented(
    { identifier: "over", date: 0, data: { shown_until: SENT } },
    { identifier: "running", date: 0, data: { shown_until: SENT + 60 } },
    { identifier: "no end", date: 0, data: {} },
  );
  await dismissEnded(SENT * 1000 + 1);
  expect(dismissed()).toEqual(["over"]);
});

it("shows a push that comes while the app is open as it is told to, and never one that takes down", async () => {
  const how = jest.fn(async () => ({ banner: false, sound: true }));
  showWhileOpen(how);
  const handler = jest.mocked(Notifications.setNotificationHandler).mock.calls[0]?.[0];
  const shown = (data: object) =>
    handler?.handleNotification({ request: { content: { data } } } as never);
  expect(await shown({ kind: "geo.sos", path: "/map", notification_id: "n1" })).toMatchObject({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: true,
  });
  expect(how).toHaveBeenCalledWith({ kind: "geo.sos", path: "/map", notificationId: "n1" });
  expect(await shown({ take_down: "chat-1" })).toMatchObject({
    shouldShowBanner: false,
    shouldPlaySound: false,
  });
  expect(how).toHaveBeenCalledTimes(1);
});
