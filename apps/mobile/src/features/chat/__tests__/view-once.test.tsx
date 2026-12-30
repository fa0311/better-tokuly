import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, media } from "@tokuly/api";
import { Image } from "expo-image";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { LineMenuContent } from "#/components/message";
import { said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";
import { onceViews } from "../once-views";
import { useOnceViewer } from "../view-once";

const mockOpen = jest.fn();
const mockReport = jest.fn();
const mockShots = new Set<() => void>();
jest.mock("expo-screen-capture", () => ({
  addScreenshotListener: (taken: () => void) => {
    mockShots.add(taken);
    return { remove: () => mockShots.delete(taken) };
  },
}));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
let mockIds = 0;
jest.mock("expo-crypto", () => ({
  ...jest.requireActual<object>("expo-crypto"),
  randomUUID: () => `view-${++mockIds}`,
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({
    sessionId: "main",
    userId: "me",
    api: { service: () => ({ openViewOnce: mockOpen, reportScreenshot: mockReport }) },
  }),
}));

const message = (openedByIds: string[] = [], sender = "haru") =>
  create(chat.MessageSchema, {
    id: "m1",
    conversationId: "c1",
    kind: chat.MessageKind.VIEW_ONCE,
    sender: person({ id: sender, handle: sender, displayName: sender }),
    viewOnce: { state: chat.ViewOnceState.READY, openedByIds },
  });
const photo = create(media.AttachmentSchema, {
  kind: media.AssetKind.IMAGE,
  url: "https://media.test/until/1/a.webp",
});

function Talk({ shown, onMenu }: { shown: chat.Message; onMenu(): LineMenuContent }) {
  const once = useOnceViewer();
  return (
    <>
      <MessageBubble
        message={shown}
        myId="me"
        first
        last
        group={false}
        readers={0}
        once={once}
        menu={onMenu}
        onJump={() => {}}
        onReact={() => {}}
        onUnsent={() => {}}
      />
      {once.node}
    </>
  );
}

async function show(shown: chat.Message) {
  const onMenu = jest.fn(() => ({ id: "m", actions: [] }));
  const client = testQueryClient();
  const tree = (next: chat.Message) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <Talk shown={next} onMenu={onMenu} />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
  const view = await render(tree(shown));
  return { onMenu, update: (next: chat.Message) => view.rerender(tree(next)) };
}

const card = () => screen.getByTestId("view-once");
const loads = (...answers: boolean[]) => {
  const prefetch = jest.spyOn(Image, "prefetch");
  prefetch.mockReset();
  for (const answer of answers) prefetch.mockResolvedValueOnce(answer);
  return prefetch;
};

beforeEach(() => {
  mockOpen.mockReset();
  mockReport.mockReset();
  onceViews.clear();
});

test("a photo opens once, in memory only, with nothing to keep it by", async () => {
  mockOpen.mockResolvedValue({ attachment: photo });
  const prefetch = loads(true);
  const { update } = await show(message());
  expect(card()).toHaveAccessibleName("1回だけの写真 タップで見る");
  await fireEvent.press(card());
  await waitFor(() => expect(screen.getByTestId("media-viewer")).toBeTruthy());
  expect(prefetch).toHaveBeenCalledWith(photo.url, "memory");
  expect(screen.getByTestId("viewer-note")).toHaveTextContent("とじると、もう見られないよ");
  expect(screen.queryByTestId("media-save")).toBeNull();
  expect(screen.queryByTestId("media-share")).toBeNull();
  await fireEvent.press(screen.getByTestId("viewer-close"));
  await update(message(["me"]));
  expect(card()).toHaveAccessibleName("1回だけの写真 もう見たよ");
  await fireEvent.press(card());
  expect(mockOpen).toHaveBeenCalledTimes(1);
});

test("a photo that did not load can be opened again, as the same view", async () => {
  mockOpen.mockResolvedValue({ attachment: photo });
  loads(false, true);
  const { update } = await show(message());
  await fireEvent.press(card());
  await waitFor(() => expect(said).toHaveBeenCalled());
  await update(message(["me"]));
  expect(card()).toHaveAccessibleName("1回だけの写真 タップで見る");
  await fireEvent.press(card());
  await waitFor(() => expect(screen.getByTestId("media-viewer")).toBeTruthy());
  const [first, second] = mockOpen.mock.calls.map(([request]) => request.viewId);
  expect(first).toBeTruthy();
  expect(second).toBe(first);
});

test("a screenshot is reported while the photo is on the screen, and not before or after", async () => {
  mockOpen.mockResolvedValue({ attachment: photo });
  mockReport.mockResolvedValue({});
  loads(true);
  await show(message());
  expect(mockShots.size).toBe(0);
  await fireEvent.press(card());
  await waitFor(() => expect(screen.getByTestId("media-viewer")).toBeTruthy());
  await act(async () => {
    for (const taken of mockShots) taken();
  });
  expect(mockReport).toHaveBeenCalledWith({ messageId: "m1" });
  await fireEvent.press(screen.getByTestId("viewer-close"));
  expect(mockShots.size).toBe(0);
});

test("one the server says was opened is not offered again", async () => {
  mockOpen.mockRejectedValue(
    new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": "VIEW_ONCE_OPENED" }),
  );
  loads();
  const { update } = await show(message());
  await fireEvent.press(card());
  await waitFor(() => expect(said).toHaveBeenCalled());
  await update(message(["me"]));
  expect(card()).toHaveAccessibleName("1回だけの写真 もう見たよ");
});

test("whoever sent it hears whether it was seen, cannot open it, and has its menu", async () => {
  const { onMenu, update } = await show(message([], "me"));
  expect(card()).toHaveAccessibleName("1回だけの写真 まだ見られてないよ");
  await fireEvent.press(card());
  expect(mockOpen).not.toHaveBeenCalled();
  await act(async () => fireEvent(card(), "longPress"));
  expect(onMenu).toHaveBeenCalled();
  await update(message(["haru"], "me"));
  expect(card()).toHaveAccessibleName("1回だけの写真 見られたよ");
});
