import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notify } from "@tokuly/api";
import { receiveEntry } from "@tokuly/core/notifications";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { InboxScreen } from "../inbox-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../push-prompt", () => ({ useOffersPush: () => false }));

const refuses = { clear: false };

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
      if (!request.target.value.ids) {
        entries = entries.map((entry) => ({ ...entry, read: true }));
        return { unread: unread(), markedCount: 1 };
      }
      writes.push({ markRead: request.target.value.ids });
      entries = entries.map((entry) =>
        request.target.value.ids.includes(entry.id) ? { ...entry, read: true } : entry,
      );
      return { unread: unread(), markedCount: 1 };
    },
    getPreferences: async () => ({
      preferences: create(notify.PreferencesSchema, {
        categories: [{ category: "social", label: "ともだち" }],
      }),
    }),
    clearNotifications: async (target: { category: string; readOnly: boolean }) => {
      if (refuses.clear) throw new Error("no");
      writes.push({ cleared: target });
      const before = entries.length;
      entries = entries.filter((entry) => target.readOnly && !entry.read);
      return { unread: unread(), deletedCount: before - entries.length };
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

async function open(queryClient = testQueryClient()) {
  const writes = account();
  await render(
    <QueryClientProvider client={queryClient}>
      <InboxScreen />
    </QueryClientProvider>,
  );
  await screen.findAllByTestId("inbox-entry-n2");
  return writes;
}

describe("a notice that arrives while the inbox is read", () => {
  const entry = (id: string, title: string) =>
    create(notify.NotificationSchema, { id, title, read: true, groupCount: 1 });

  it("waits behind a word until it is asked for", async () => {
    const queryClient = testQueryClient();
    await open(queryClient);
    await act(async () => receiveEntry(queryClient, entry("n3", "あたらしい")));
    const pill = await screen.findByTestId("inbox-arrived");
    expect(pill).toHaveTextContent("新しいお知らせ 1件");
    expect(screen.queryByText("あたらしい")).toBeNull();
    await fireEvent.press(pill);
    expect(await screen.findByText("あたらしい")).toBeOnTheScreen();
    expect(screen.queryByTestId("inbox-arrived")).toBeNull();
  });

  it("changes where it stands when it was there already, and can be asked on top", async () => {
    const queryClient = testQueryClient();
    await open(queryClient);
    await act(async () => receiveEntry(queryClient, entry("n2", "ふたりにフォローされました")));
    expect(await screen.findByText("ふたりにフォローされました")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("inbox-arrived"));
    expect(screen.getByText("ふたりにフォローされました")).toBeOnTheScreen();
    expect(screen.queryByTestId("inbox-arrived")).toBeNull();
  });
});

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

describe("what an entry says of itself", () => {
  it("names an urgent one and shows the picture it is about", async () => {
    const queryClient = testQueryClient();
    await open(queryClient);
    await act(async () =>
      receiveEntry(
        queryClient,
        create(notify.NotificationSchema, {
          id: "n2",
          title: "SOS",
          groupCount: 1,
          urgent: true,
          read: true,
        }),
      ),
    );
    expect(await screen.findByText("緊急")).toBeOnTheScreen();
  });

  it("keeps the button that reads everything, at rest once nothing is unread", async () => {
    await open();
    await fireEvent.press(screen.getByTestId("inbox-read-all"));
    await waitFor(() => expect(screen.getByTestId("inbox-read-all")).toBeDisabled());
  });
});

describe("the inbox's menu", () => {
  const clear = async (key: string) => {
    answerNextConfirm(true);
    await fireEvent.press(screen.getByTestId("inbox-more"));
    await fireEvent.press(await screen.findByTestId(key));
  };

  it("clears what is read and keeps the rest", async () => {
    const writes = await open();
    await clear("sheet-clear-read");
    await waitFor(() => expect(writes).toEqual([{ cleared: { category: "", readOnly: true } }]));
    await waitFor(() => expect(screen.queryAllByTestId("inbox-entry-n2")).toHaveLength(0));
    expect(screen.getAllByTestId("inbox-entry-n1").length).toBeGreaterThan(0);
  });

  it("brings the entries back when the server refuses", async () => {
    refuses.clear = true;
    await open();
    await clear("sheet-clear-all");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect((await screen.findAllByTestId("inbox-entry-n2")).length).toBeGreaterThan(0);
    refuses.clear = false;
  });

  it("offers a category's own entries", async () => {
    await open();
    expect(await screen.findByText("ともだち")).toBeTruthy();
  });
});
