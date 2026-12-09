import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notify } from "@tokuly/api";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { InboxScreen } from "../inbox-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../push-card", () => ({ PushCard: () => null }));

/** The inbox service of one account: two entries, the first unread; every write it was sent. */
function account() {
  let entries = [
    create(notify.NotificationSchema, {
      id: "n1",
      title: "いいねされました",
      read: false,
      groupCount: 1,
    }),
    create(notify.NotificationSchema, {
      id: "n2",
      title: "フォローされました",
      read: true,
      groupCount: 1,
    }),
  ];
  const unread = () =>
    create(notify.UnreadCountSchema, { total: entries.filter((entry) => !entry.read).length });
  const writes: Record<string, unknown>[] = [];
  const service = {
    getUnreadCount: async () => ({ unread: unread() }),
    listNotifications: async () => ({ notifications: entries, unread: unread() }),
    markRead: async (request: { target: { value: { ids: string[] } } }) => {
      writes.push({ markRead: request.target.value.ids });
      entries = entries.map((entry) =>
        request.target.value.ids.includes(entry.id) ? { ...entry, read: true } : entry,
      );
      return { unread: unread(), markedCount: 1 };
    },
    deleteNotifications: async ({ notificationIds }: { notificationIds: string[] }) => {
      writes.push({ deleted: notificationIds });
      entries = entries.filter((entry) => !notificationIds.includes(entry.id));
      return { unread: unread() };
    },
  };
  const object = { service: () => service };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: object as never });
  return writes;
}

async function open() {
  const writes = account();
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <InboxScreen />
    </QueryClientProvider>,
  );
  await screen.findAllByTestId("inbox-entry-n2");
  return writes;
}

describe("InboxScreen rows", () => {
  it("deletes an entry swiped away, from every tab", async () => {
    const writes = await open();
    fireEvent(screen.getAllByTestId("inbox-swipe-n2")[0]!, "accessibilityAction", {
      nativeEvent: { actionName: "delete" },
    });
    await waitFor(() => expect(screen.queryAllByTestId("inbox-entry-n2")).toHaveLength(0));
    expect(writes).toEqual([{ deleted: ["n2"] }]);
  });

  it("marks an unread entry read with a swipe; a read one offers only the delete", async () => {
    const writes = await open();
    expect(screen.getAllByTestId("inbox-swipe-n2")[0]!.props.accessibilityActions).toEqual([
      { name: "delete", label: "削除" },
    ]);
    fireEvent(screen.getAllByTestId("inbox-swipe-n1")[0]!, "accessibilityAction", {
      nativeEvent: { actionName: "read" },
    });
    await waitFor(() => expect(writes).toEqual([{ markRead: ["n1"] }]));
  });

  it("holds the same actions in the long-press menu", async () => {
    const writes = await open();
    fireEvent(screen.getAllByTestId("inbox-entry-n1")[0]!, "longPress");
    fireEvent.press(await screen.findByText("削除"));
    await waitFor(() => expect(writes).toEqual([{ deleted: ["n1"] }]));
  });
});
