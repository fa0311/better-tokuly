import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, fromDate } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { useLive } from "../live";
import { send } from "../outbox";
import {
  PovAnswerSheet,
  PovProvider,
  PovReplyFooter,
  PovRequestCard,
  PovRequestSheet,
} from "../pov";
import { UnderTalkHead } from "../talk-bars";

const mockPov = {
  requestPov: jest.fn(),
  declinePov: jest.fn(),
  cancelPov: jest.fn(),
  savePov: jest.fn(),
};
let mockActive = () => true;
let mockAdded: ((media: unknown[]) => void) | undefined;

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("../outbox", () => ({ send: jest.fn() }));
jest.mock("../data", () => ({
  useWho: () => jest.requireActual("@tokuly/core/chat").whoIs(),
  povClient: () => mockPov,
  messageClient: { listPinnedMessages: async () => ({ messages: [] }) },
  useCapabilities: () => ({ povAnswerSeconds: 7200 }),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: "main", userId: "me" }),
  isActive: () => mockActive(),
}));
// The camera and the library are the shared add-media's: here they hand over what the test says.
jest.mock("#/features/media/add-media", () => ({
  useAddMedia: ({ onAdd }: { onAdd(media: unknown[]): void }) => {
    mockAdded = onAdd;
    return { open: jest.fn(), openCamera: jest.fn(), openLibrary: jest.fn(), node: null };
  },
}));

const peer = { id: "u2", handle: "mio", displayName: "みお" } as never;
const soon = () => fromDate(new Date(Date.now() + 90 * 60_000));

const request = (fields: Record<string, unknown> = {}) =>
  create(chat.PovRequestSchema, {
    id: "r1",
    conversationId: "c1",
    requesterId: "u2",
    requestMessageId: "m1",
    state: chat.PovState.OPEN,
    expiresAt: soon(),
    ...fields,
  } as never);
const asked = (fields: Record<string, unknown> = {}) =>
  create(chat.MessageSchema, {
    id: "m1",
    conversationId: "c1",
    kind: chat.MessageKind.POV_REQUEST,
    povRequest: request(fields),
  });

const answer = jest.fn();
const jumpTo = jest.fn();

function show(children: ReactNode, writable = true, group = false) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PovProvider value={{ peer: group ? undefined : peer, group, writable, answer, jumpTo }}>
          {children}
        </PovProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockActive = () => true;
  useLive.getState().reset();
});

describe("asking for a POV", () => {
  it("sends the note picked from the ideas, and the request waits in the conversation", async () => {
    mockPov.requestPov.mockResolvedValue({ request: request({ requesterId: "me" }) });
    const onClose = jest.fn();
    const onSent = jest.fn();
    await show(
      <PovRequestSheet visible conversationId="c1" peer={peer} onClose={onClose} onSent={onSent} />,
    );
    expect(screen.getByText(/みおに「いま見てる景色」.*2時間以内/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pov-idea-doing"));
    expect(screen.getByTestId("pov-note").props.value).toBe("なにしてる？");
    await fireEvent.press(screen.getByTestId("pov-request-send"));
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(mockPov.requestPov).toHaveBeenCalledWith({ conversationId: "c1", note: "なにしてる？" });
    expect(onClose).toHaveBeenCalled();
    expect(useLive.getState().openPov.c1?.id).toBe("r1");
  });

  it("says why when the server refuses, and stays open", async () => {
    mockPov.requestPov.mockRejectedValue(new Error("no"));
    const onClose = jest.fn();
    await show(
      <PovRequestSheet
        visible
        conversationId="c1"
        peer={peer}
        onClose={onClose}
        onSent={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByTestId("pov-request-send"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says a refused note under it, and keeps the words", async () => {
    mockPov.requestPov.mockRejectedValue(
      new ConnectError(
        "no",
        Code.InvalidArgument,
        new Headers({ "x-tokuly-error": "NOTE_TOO_LONG" }),
      ),
    );
    await show(
      <PovRequestSheet
        visible
        conversationId="c1"
        peer={peer}
        onClose={jest.fn()}
        onSent={jest.fn()}
      />,
    );
    await fireEvent.changeText(screen.getByTestId("pov-note"), "いまどこ");
    await fireEvent.press(screen.getByTestId("pov-request-send"));
    expect(await screen.findByText("ひとことは200文字までだよ")).toBeOnTheScreen();
    expect(screen.getByTestId("pov-note")).toHaveProp("value", "いまどこ");
    expect(said).not.toHaveBeenCalled();
  });

  it("shows nothing of a request under an account that took over meanwhile", async () => {
    mockPov.requestPov.mockResolvedValue({ request: request({ requesterId: "me" }) });
    const onClose = jest.fn();
    await show(
      <PovRequestSheet
        visible
        conversationId="c1"
        peer={peer}
        onClose={onClose}
        onSent={jest.fn()}
      />,
    );
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("pov-request-send"));
    await waitFor(() => expect(mockPov.requestPov).toHaveBeenCalled());
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
    expect(onClose).not.toHaveBeenCalled();
    expect(useLive.getState().openPov.c1).toBeUndefined();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("a POV request in the conversation", () => {
  it("is answered or declined by the person asked", async () => {
    mockPov.declinePov.mockResolvedValue({ request: request({ state: chat.PovState.DECLINED }) });
    await show(<PovRequestCard message={asked({ note: "今どこ？" })} myId="me" />);
    expect(screen.getByText("みおがPOVをリクエスト！")).toBeTruthy();
    expect(screen.getByText("「今どこ？」")).toBeTruthy();
    expect(screen.getByTestId("pov-status").props.children).toMatch(/^あと /);
    expect(screen.queryByTestId("pov-cancel")).toBeNull();
    await fireEvent.press(screen.getByTestId("pov-answer"));
    expect(answer).toHaveBeenCalledWith("r1");
    await fireEvent.press(screen.getByTestId("pov-decline"));
    await waitFor(() => expect(mockPov.declinePov).toHaveBeenCalledWith({ requestId: "r1" }));
  });

  it("can only be taken back by the one who asked", async () => {
    mockPov.cancelPov.mockResolvedValue({ request: request({ state: chat.PovState.CANCELLED }) });
    await show(<PovRequestCard message={asked({ requesterId: "me" })} myId="me" />);
    expect(screen.getByText("みおにPOVをリクエスト中！")).toBeTruthy();
    expect(screen.queryByTestId("pov-answer")).toBeNull();
    await fireEvent.press(screen.getByTestId("pov-cancel"));
    await waitFor(() => expect(mockPov.cancelPov).toHaveBeenCalledWith({ requestId: "r1" }));
  });

  it("offers nothing to someone who may not write here, or once its time is over", async () => {
    const view = await show(<PovRequestCard message={asked()} myId="me" />, false);
    expect(screen.queryByTestId("pov-answer")).toBeNull();
    await view.unmount();
    await show(
      <PovRequestCard
        message={asked({ expiresAt: fromDate(new Date(Date.now() - 1000)) })}
        myId="me"
      />,
    );
    expect(screen.getByTestId("pov-status").props.children).toBe(
      "時間切れ…またリクエストしてみてね",
    );
    expect(screen.queryByTestId("pov-answer")).toBeNull();
  });

  it("leads to the answer once it came, and says how it ended otherwise", async () => {
    const view = await show(
      <PovRequestCard
        message={asked({ state: chat.PovState.ANSWERED, replyMessageId: "m2", requesterId: "me" })}
        myId="me"
      />,
    );
    expect(screen.getByTestId("pov-status").props.children).toBe("POVが届いたよ！");
    await fireEvent.press(screen.getByTestId("pov-view"));
    expect(jumpTo).toHaveBeenCalledWith("m2");
    await view.unmount();
    await show(
      <PovRequestCard
        message={asked({ state: chat.PovState.DECLINED, requesterId: "me" })}
        myId="me"
      />,
    );
    expect(screen.getByTestId("pov-status").props.children).toBe("みおは今回はパスだって");
  });
});

describe("a POV request in a group", () => {
  const groupAsk = (fields: Record<string, unknown> = {}) =>
    create(chat.MessageSchema, {
      ...asked({ targetId: "", ...fields }),
      sender: person({ id: "u2", handle: "mio", displayName: "みお" }),
    } as never);

  it("is answered once by each member, and never declined", async () => {
    const view = await show(<PovRequestCard message={groupAsk()} myId="me" />, true, true);
    expect(screen.getByText("みおがPOVをリクエスト！")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pov-answer"));
    expect(answer).toHaveBeenCalledWith("r1");
    expect(screen.queryByTestId("pov-decline")).toBeNull();
    await view.unmount();
    await show(
      <PovRequestCard message={groupAsk({ answeredBy: ["u3", "me"] })} myId="me" />,
      true,
      true,
    );
    expect(screen.queryByTestId("pov-answer")).toBeNull();
    expect(screen.getByTestId("pov-answered").props.children).toBe("POVを送ったよ！");
  });

  it("asks everyone, and counts the answers for the one who asked", async () => {
    await show(
      <PovRequestCard
        message={groupAsk({ requesterId: "me", answeredBy: ["u2", "u3"] })}
        myId="me"
      />,
      true,
      true,
    );
    expect(screen.getByText("みんなにPOVをリクエスト中！")).toBeTruthy();
    expect(screen.getByTestId("pov-answered").props.children).toBe("2人がPOVを送ったよ！");
    expect(screen.getByTestId("pov-cancel")).toBeTruthy();
  });
});

describe("a POV answer", () => {
  const reply = (fields: Record<string, unknown> = {}, senderId = "u2") =>
    create(chat.MessageSchema, {
      id: "m2",
      conversationId: "c1",
      kind: chat.MessageKind.MEDIA,
      sender: person({ id: senderId }),
      povReply: { requestId: "r1", requesterId: "me", expiresAt: soon(), ...fields },
    } as never);

  it("is saved by the one who asked, before it disappears", async () => {
    mockPov.savePov.mockResolvedValue({ request: request({ saved: true }) });
    await show(<PovReplyFooter message={reply()} myId="me" onBrand={false} />);
    expect(screen.getByText(/で消えるよ/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pov-save"));
    await waitFor(() => expect(mockPov.savePov).toHaveBeenCalledWith({ requestId: "r1" }));
  });

  it("has nothing to save for the one who sent it, or once it is saved", async () => {
    const view = await show(
      <PovReplyFooter message={reply({ requesterId: "u2" }, "me")} myId="me" onBrand />,
    );
    expect(screen.queryByTestId("pov-save")).toBeNull();
    await view.unmount();
    // In a group, someone else's answer to someone else's request.
    const other = await show(
      <PovReplyFooter message={reply({ requesterId: "u3" })} myId="me" onBrand={false} />,
    );
    expect(screen.queryByTestId("pov-save")).toBeNull();
    await other.unmount();
    await show(<PovReplyFooter message={reply({ saved: true })} myId="me" onBrand={false} />);
    expect(screen.getByText("保存済み")).toBeTruthy();
    expect(screen.queryByTestId("pov-save")).toBeNull();
  });

  it("is what was taken, up to four, with a line, sent to the request", async () => {
    const onClose = jest.fn();
    await show(
      <PovAnswerSheet conversationId="c1" requestId="r1" onClose={onClose} onSent={jest.fn()} />,
    );
    expect(screen.getByTestId("pov-send").props.accessibilityState?.disabled).toBe(true);
    const shot = (name: string) => ({
      kind: "image",
      uri: `file:///${name}`,
      name,
      contentType: "image/jpeg",
    });
    await act(async () =>
      mockAdded?.(["a", "b", "c", "d", "e"].map((name) => shot(`${name}.jpg`))),
    );
    expect(screen.getByTestId("pov-shots").props.children).toHaveLength(4);
    expect(screen.getByTestId("pov-camera").props.accessibilityState?.disabled).toBe(true);
    await fireEvent.press(screen.getByTestId("pov-shot-remove-0"));
    await fireEvent.changeText(screen.getByTestId("pov-caption"), " 屋上だよ ");
    await fireEvent.press(screen.getByTestId("pov-send"));
    expect(send).toHaveBeenCalledWith(expect.anything(), "c1", {
      text: "屋上だよ",
      files: ["b", "c", "d"].map((name) => expect.objectContaining({ name: `${name}.jpg` })),
      povRequestId: "r1",
    });
    expect(onClose).toHaveBeenCalled();
  });
});

describe("the banner of a waiting request", () => {
  it("leads to the request while it is open, and goes when it is answered", async () => {
    const onOpen = jest.fn();
    await show(
      <UnderTalkHead
        conversation={create(chat.ConversationSchema, { id: "c1" })}
        myId="me"
        asks={false}
        onJump={onOpen}
      >
        {() => null}
      </UnderTalkHead>,
    );
    expect(screen.queryByTestId("pov-banner")).toBeNull();
    await act(async () => useLive.getState().setOpenPov("c1", request()));
    expect(screen.getByText("POVリクエストが届いてるよ！")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pov-banner"));
    expect(onOpen).toHaveBeenCalledWith("m1");
    await act(async () =>
      useLive.getState().setOpenPov("c1", request({ state: chat.PovState.ANSWERED })),
    );
    expect(screen.queryByTestId("pov-banner")).toBeNull();
  });

  it("never takes an older answer over a newer event", () => {
    const live = useLive.getState();
    live.setOpenPov("c1", request({ state: chat.PovState.ANSWERED }), 2000);
    // The conversation as it was asked for before the answer came.
    live.setOpenPov("c1", request(), 1000);
    expect(useLive.getState().openPov.c1).toBeUndefined();
  });
});
